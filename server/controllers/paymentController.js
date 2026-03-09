const { Op } = require('sequelize');
const asyncHandler = require('../middleware/asyncHandler');
const { sequelize, Order, Payment, OrderStatusHistory } = require('../models');
const razorpayService = require('../services/razorpayService');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

// @desc    Verify Razorpay payment signature
// @route   POST /api/v1/payments/verify
// @access  Private (Frontend calls this after successful Razorpay checkout pop-up)
exports.verifyPayment = asyncHandler(async (req, res, next) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        throw new AppError('Missing payment verification details', 400, 'INVALID_INPUT');
    }

    const isVerified = razorpayService.verifyPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    );

    if (!isVerified) {
        throw new AppError('Payment signature verification failed', 400, 'PAYMENT_FAILED');
    }

    // Process idempotently in a transaction
    await sequelize.transaction(async (t) => {
        const payment = await Payment.findOne({
            where: { razorpay_order_id },
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!payment) {
            throw new AppError('Razorpay order not found in system', 404, 'PAYMENT_NOT_FOUND');
        }

        if (payment.status === 'captured') {
            // Idempotent return
            return res.status(200).json({ success: true, message: 'Payment already verified' });
        }

        payment.razorpay_payment_id = razorpay_payment_id;
        payment.razorpay_signature = razorpay_signature;
        payment.status = 'captured';
        await payment.save({ transaction: t });

        const order = await Order.findByPk(payment.order_id, { lock: t.LOCK.UPDATE, transaction: t });

        if (order.status === 'processing') {
            order.status = 'confirmed';
            await order.save({ transaction: t });

            await OrderStatusHistory.create({
                order_id: order.id,
                status: 'confirmed',
                changed_by: req.user.id,
                note: 'Razorpay payment verified successfully'
            }, { transaction: t });
        }
    });

    res.status(200).json({ success: true, message: 'Payment verified and order confirmed' });
});

// @desc    Razorpay Webhook for async payment processing
// @route   POST /api/v1/payments/webhook
// @access  Public (Called by Razorpay server)
exports.razorpayWebhook = asyncHandler(async (req, res, next) => {
    // Webhook signature verification
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const crypto = require('crypto');
    const signature = req.headers['x-razorpay-signature'];

    if (!signature) {
        return res.status(400).send('Missing signature');
    }

    const expectedSignature = crypto.createHmac('sha256', secret)
        .update(JSON.stringify(req.body))
        .digest('hex');

    if (expectedSignature !== signature) {
        return res.status(400).send('Invalid webhook signature');
    }

    const event = req.body.event;

    // We only care about payment.captured or payment.failed
    if (event === 'payment.captured') {
        const paymentEntity = req.body.payload.payment.entity;
        const razorpay_order_id = paymentEntity.order_id;
        const razorpay_payment_id = paymentEntity.id;

        await sequelize.transaction(async (t) => {
            const payment = await Payment.findOne({
                where: { razorpay_order_id },
                lock: t.LOCK.UPDATE,
                transaction: t
            });

            if (payment && payment.status !== 'captured') {
                payment.razorpay_payment_id = razorpay_payment_id;
                payment.status = 'captured';
                await payment.save({ transaction: t });

                const order = await Order.findByPk(payment.order_id, { lock: t.LOCK.UPDATE, transaction: t });

                if (order && order.status === 'processing') {
                    order.status = 'confirmed';
                    await order.save({ transaction: t });

                    await OrderStatusHistory.create({
                        order_id: order.id,
                        status: 'confirmed',
                        changed_by: order.user_id, // Best approximation since system triggers this
                        note: 'Razorpay webhook processed payment capture'
                    }, { transaction: t });

                    logger.info(`Order ${order.id} confirmed via webhook`);
                }
            }
        });
    }

    res.status(200).send('OK');
});
