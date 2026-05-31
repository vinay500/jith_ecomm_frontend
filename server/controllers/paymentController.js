const { Op } = require('sequelize');
const asyncHandler = require('../middleware/asyncHandler');
const { sequelize, Order, Payment, OrderStatusHistory, OrderStatus, PaymentStatus, User } = require('../models');
const razorpayService = require('../services/razorpayService');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger').createServiceLogger('payment');
const shipmentService = require('../services/shipmentService');

// Helper to get master ID
const getMasterId = async (ModelObj, field, value) => {
    let record = await ModelObj.findOne({ where: { [field]: value } });
    if (!record) record = await ModelObj.create({ [field]: value });
    return record.id;
};

// @desc    Verify Razorpay payment signature
// @route   POST /api/v1/payments/verify
// @access  Private (Frontend calls this after successful Razorpay checkout pop-up)
exports.verifyPayment = asyncHandler(async (req, res, next) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const action = 'PAYMENT_VERIFY';
    const mobile = req.user.mobile_number;

    logger.info(`START Payment verification process. Body: ${JSON.stringify(req.body)}. MOBILE: ${mobile}, RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        logger.error(`FAILED Payment verification: Missing input details. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Missing payment verification details', 400, 'INVALID_INPUT');
    }

    logger.info(`STEP Validating Razorpay cryptographic signature. RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });
    const isVerified = razorpayService.verifyPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    );

    if (!isVerified) {
        logger.error(`FAILED Payment verification: Cryptographic mismatch. RZP_ORDER_ID: ${razorpay_order_id}, MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Payment signature verification failed', 400, 'PAYMENT_FAILED');
    }

    logger.info(`STEP Fetching master status IDs.`, { action, mobile });
    const capturedPaymentStatusId = await getMasterId(PaymentStatus, 'name', 'captured');
    const confirmedOrderStatusId = await getMasterId(OrderStatus, 'name', 'confirmed');
    const processingOrderStatusId = await getMasterId(OrderStatus, 'name', 'processing');

    logger.info(`STEP Starting idempotent DB transaction for payment capture.`, { action, mobile });
    await sequelize.transaction(async (t) => {
        logger.info(`STEP Fetching payment intent record. RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });
        const payment = await Payment.findOne({
            where: { transaction_id: razorpay_order_id },
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!payment) {
            logger.error(`FAILED Payment verification: Record not found in system. RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });
            throw new AppError('Razorpay order not found in system', 404, 'PAYMENT_NOT_FOUND');
        }

        if (payment.payment_status_id === capturedPaymentStatusId) {
            logger.info(`SUCCESS Payment already captured (Idempotent). RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });
            return;
        }

        logger.info(`STEP Updating payment record to 'captured'. RZP_PAYMENT_ID: ${razorpay_payment_id}`, { action, mobile });
        payment.provider_payment_id = razorpay_payment_id;
        payment.payment_status_id = capturedPaymentStatusId;
        await payment.save({ transaction: t });

        logger.info(`STEP Fetching and updating associated order. ORDER_ID: ${payment.order_id}`, { action, mobile });
        const order = await Order.findByPk(payment.order_id, { lock: t.LOCK.UPDATE, transaction: t });

        if (order.status_id === processingOrderStatusId || order.status_id === (await getMasterId(OrderStatus, 'name', 'placed'))) {
            order.status_id = confirmedOrderStatusId;
            await order.save({ transaction: t });

            logger.info(`STEP Recording order status history: 'confirmed'.`, { action, mobile });
            await OrderStatusHistory.create({
                order_id: order.id,
                status_id: confirmedOrderStatusId,
                updated_by_id: req.user.id,
                notes: 'Razorpay payment verified successfully'
            }, { transaction: t });

            logger.info(`STEP Triggering Delhivery shipment creation. ORDER_ID: ${order.id}`, { action, mobile });
            await shipmentService.processOrderShipment(order.id, t);
        }
    });

    logger.info(`SUCCESS Payment verification and order confirmation complete. MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({ success: true, message: 'Payment verified and order confirmed' });
});


// @desc    Razorpay Webhook for async payment processing
// @route   POST /api/v1/payments/webhook
// @access  Public (Called by Razorpay server)
exports.razorpayWebhook = asyncHandler(async (req, res, next) => {
    const action = 'WEBHOOK_RAZORPAY';
    const mobile = 'SYSTEM';

    logger.info(`START Razorpay webhook received. Event: ${req.body.event}. Body: ${JSON.stringify(req.body)}`, { action, mobile });

    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const crypto = require('crypto');
    const signature = req.headers['x-razorpay-signature'];

    if (!signature) {
        logger.error(`FAILED Webhook: Missing x-razorpay-signature header.`, { action, mobile });
        return res.status(400).send('Missing signature');
    }

    const expectedSignature = crypto.createHmac('sha256', secret)
        .update(JSON.stringify(req.body))
        .digest('hex');

    if (expectedSignature !== signature) {
        logger.error(`FAILED Webhook: Signature mismatch.`, { action, mobile });
        return res.status(400).send('Invalid webhook signature');
    }

    const event = req.body.event;
    logger.info(`STEP Webhook signature verified. Event: ${event}`, { action, mobile });

    if (event === 'payment.captured') {
        const paymentEntity = req.body.payload.payment.entity;
        const razorpay_order_id = paymentEntity.order_id;
        const razorpay_payment_id = paymentEntity.id;

        logger.info(`STEP Processing 'payment.captured' event. RZP_ORDER_ID: ${razorpay_order_id}, RZP_PAYMENT_ID: ${razorpay_payment_id}`, { action, mobile });

        const capturedPaymentStatusId = await getMasterId(PaymentStatus, 'name', 'captured');
        const confirmedOrderStatusId = await getMasterId(OrderStatus, 'name', 'confirmed');
        const processingOrderStatusId = await getMasterId(OrderStatus, 'name', 'processing');

        await sequelize.transaction(async (t) => {
            logger.info(`STEP Fetching payment intent. RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });
            const payment = await Payment.findOne({
                where: { transaction_id: razorpay_order_id },
                lock: t.LOCK.UPDATE,
                transaction: t
            });

            if (payment && payment.payment_status_id !== capturedPaymentStatusId) {
                logger.info(`STEP Updating payment status to 'captured'.`, { action, mobile });
                payment.provider_payment_id = razorpay_payment_id;
                payment.payment_status_id = capturedPaymentStatusId;
                await payment.save({ transaction: t });

                const order = await Order.findByPk(payment.order_id, { lock: t.LOCK.UPDATE, transaction: t });

                if (order && (order.status_id === processingOrderStatusId || order.status_id === (await getMasterId(OrderStatus, 'name', 'placed')))) {
                    logger.info(`STEP Updating order status to 'confirmed'. ORDER_ID: ${order.id}`, { action, mobile });
                    order.status_id = confirmedOrderStatusId;
                    await order.save({ transaction: t });

                    await OrderStatusHistory.create({
                        order_id: order.id,
                        status_id: confirmedOrderStatusId,
                        updated_by_id: order.user_id,
                        notes: 'Razorpay webhook processed payment capture'
                    }, { transaction: t });

                    logger.info(`STEP Triggering Delhivery shipment.`, { action, mobile });
                    await shipmentService.processOrderShipment(order.id, t);

                    logger.info(`SUCCESS Order ${order.id} confirmed and shipment triggered via webhook.`, { action, mobile });
                }
            } else {
                logger.info(`SUCCESS Webhook ignored: Payment already captured or record missing.`, { action, mobile });
            }
        });
    } else {
        logger.info(`SUCCESS Webhook received but event '${event}' not explicitly handled.`, { action, mobile });
    }

    res.status(200).send('OK');
});


// @desc    Get current user's payment history
// @route   GET /api/v1/payments/mypayments
// @access  Private
exports.getMyPayments = asyncHandler(async (req, res, next) => {
    const payments = await Payment.findAll({
        include: [
            {
                model: Order,
                where: { user_id: req.user.id },
                attributes: ['order_number', 'total_amount', 'created_at']
            },
            {
                model: PaymentStatus,
                attributes: ['status_name']
            }
        ],
        order: [['created_at', 'DESC']]
    });

    res.status(200).json({
        success: true,
        count: payments.length,
        data: payments
    });
});

// @desc    Get all payments (Admin only)
// @route   GET /api/v1/payments
// @access  Private/Admin
exports.getAllPayments = asyncHandler(async (req, res, next) => {
    const payments = await Payment.findAll({
        include: [
            {
                model: Order,
                attributes: ['order_number', 'total_amount', 'created_at'],
                include: [
                    { model: User, attributes: ['id', 'mobile_number'] }
                ]
            },
            {
                model: PaymentStatus,
                attributes: ['status_name']
            }
        ],
        order: [['created_at', 'DESC']]
    });

    res.status(200).json({
        success: true,
        count: payments.length,
        data: payments
    });
});
// @desc    Get payment by ID
// @route   GET /api/v1/payments/:id
// @access  Private (Admins can see any, users can see only theirs)
exports.getPaymentById = asyncHandler(async (req, res, next) => {
    const payment = await Payment.findByPk(req.params.id, {
        include: [
            {
                model: Order,
                include: [
                    { model: User, attributes: ['id', 'mobile_number'] }
                ]
            },
            {
                model: PaymentStatus,
                attributes: ['status_name']
            }
        ]
    });

    if (!payment) {
        throw new AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
    }

    // Authorization check
    if (req.user.role !== 'admin' && payment.Order.user_id !== req.user.id) {
        throw new AppError('Not authorized to view this payment', 403, 'UNAUTHORIZED');
    }

    res.status(200).json({
        success: true,
        data: payment
    });
});
