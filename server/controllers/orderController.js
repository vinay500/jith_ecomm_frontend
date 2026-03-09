const { Op } = require('sequelize');
const crypto = require('crypto');
const asyncHandler = require('../middleware/asyncHandler');
const {
    sequelize, Order, OrderStatusHistory, Product,
    Cart, CartItem, Payment, InventoryLog, AdminAuditLog
} = require('../models');
const AppError = require('../utils/AppError');
const razorpayService = require('../services/razorpayService');
const { generateInvoicePDF } = require('../utils/pdfService');
const smsService = require('../services/smsService');

// Utility to generate human readable order ID
const generateReadableId = () => {
    return 'NCT-' + crypto.randomBytes(4).toString('hex').toUpperCase();
};

// @desc    Checkout cart and create order using precise row locks
// @route   POST /api/v1/orders/checkout
// @access  Private
exports.checkout = asyncHandler(async (req, res, next) => {
    const { shippingAddress, paymentMethod } = req.body;

    if (!shippingAddress || !paymentMethod) {
        throw new AppError('Shipping address and payment method are required', 400, 'INVALID_INPUT');
    }

    const userId = req.user.id;

    // 1. Fetch Cart
    const cart = await Cart.findOne({
        where: { user_id: userId },
        include: [{ model: CartItem, as: 'items' }]
    });

    if (!cart || !cart.items || cart.items.length === 0) {
        throw new AppError('Cart is empty', 400, 'CART_EMPTY');
    }

    const productIds = cart.items.map(item => item.product_id);

    // 2. Start Managed DB Transaction
    const result = await sequelize.transaction(async (t) => {

        // 3. SELECT FOR UPDATE - Lock the specific product rows to prevent concurrent overselling
        const products = await Product.findAll({
            where: { id: { [Op.in]: productIds }, is_active: true },
            lock: t.LOCK.UPDATE, // Row-level lock
            transaction: t
        });

        if (products.length !== productIds.length) {
            throw new AppError('Some products in your cart are no longer available', 400, 'PRODUCT_UNAVAILABLE');
        }

        let totalAmount = 0;
        const orderItemsSnapshot = [];

        // 4. Validate stock and build snapshot
        for (const item of cart.items) {
            const product = products.find(p => p.id === item.product_id);

            if (product.stock < item.quantity) {
                throw new AppError(`Not enough stock for ${product.name}`, 400, 'INSUFFICIENT_STOCK');
            }

            totalAmount += parseFloat(product.selling_price) * item.quantity;

            orderItemsSnapshot.push({
                product_id: product.id,
                name: product.name,
                selling_price: product.selling_price,
                mrp: product.mrp,
                quantity: item.quantity,
                // In a real app we might want to store the image URL here too
            });
        }

        // 5. Create Order
        const order = await Order.create({
            human_id: generateReadableId(),
            user_id: userId,
            status: paymentMethod === 'COD' ? 'confirmed' : 'processing', // If Razorpay, processing until paid
            total_amount: totalAmount,
            payment_method: paymentMethod,
            shipping_full_name: shippingAddress.fullName,
            shipping_line1: shippingAddress.line1,
            shipping_line2: shippingAddress.line2 || null,
            shipping_city: shippingAddress.city,
            shipping_state: shippingAddress.state,
            shipping_pincode: shippingAddress.pincode,
            shipping_mobile: shippingAddress.mobile,
            order_items: orderItemsSnapshot
        }, { transaction: t });

        // 6. Create Order Status History
        await OrderStatusHistory.create({
            order_id: order.id,
            status: order.status,
            changed_by: userId,
            note: 'Order placed'
        }, { transaction: t });

        // 7. Deduct Stock and create InventoryLogs
        for (const item of cart.items) {
            const product = products.find(p => p.id === item.product_id);

            const oldStock = product.stock;
            product.stock -= item.quantity;
            product.total_sold += item.quantity;
            await product.save({ transaction: t });

            await InventoryLog.create({
                product_id: product.id,
                stock_before: oldStock,
                stock_after: product.stock,
                change_amount: -item.quantity,
                reason: 'sale',
                reference_id: order.id,
                reference_type: 'Order',
                performed_by: userId,
                notes: `Sold via Order ${order.human_id}`
            }, { transaction: t });
        }

        // 8. Payment Gateway Intent (Razorpay)
        let rzpOrderData = null;
        if (paymentMethod === 'RAZORPAY') {
            try {
                // Razorpay creates orders in smallest currency unit (paise) which logic handles in service
                rzpOrderData = await razorpayService.createRazorpayOrder(totalAmount, 'INR', order.human_id);
            } catch (err) {
                // Standard AppError translation for client safe errors
                throw new AppError('Payment gateway is currently unavailable', 503, 'GATEWAY_ERROR');
            }

            await Payment.create({
                order_id: order.id,
                razorpay_order_id: rzpOrderData.id,
                amount: totalAmount,
                status: 'created'
            }, { transaction: t });
        }

        // 9. Empty the Cart
        await CartItem.destroy({
            where: { cart_id: cart.id },
            transaction: t
        });

        // Background dispatch SMS notification to customer
        smsService.sendSMS(
            order.shipping_mobile,
            `Thank you for your order! Your Order ID is ${order.human_id}. We'll notify you when it ships.`
        );

        return { order, rzpOrderData };
    });

    res.status(201).json({
        success: true,
        data: result
    });
});

// @desc    Get order by ID
// @route   GET /api/v1/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res, next) => {
    const order = await Order.findByPk(req.params.id, {
        include: [
            { model: OrderStatusHistory, attributes: ['status', 'note', 'created_at'] },
            { model: Payment, attributes: ['razorpay_payment_id', 'status', 'amount'] }
        ]
    });

    if (!order) {
        throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
    }

    // Check ownership
    if (order.user_id !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'delivery') {
        throw new AppError('Not authorized', 403, 'FORBIDDEN');
    }

    res.status(200).json({ success: true, data: order });
});

// @desc    Get logged in user orders
// @route   GET /api/v1/orders/myorders
// @access  Private
exports.getMyOrders = asyncHandler(async (req, res, next) => {
    const orders = await Order.findAll({
        where: { user_id: req.user.id },
        order: [['created_at', 'DESC']]
    });
    res.status(200).json({ success: true, data: orders });
});

// @desc    Cancel order (User)
// @route   PUT /api/v1/orders/:id/cancel
// @access  Private
exports.cancelOrder = asyncHandler(async (req, res, next) => {
    // Requires a transaction to safely return stock
    const result = await sequelize.transaction(async (t) => {
        const order = await Order.findByPk(req.params.id, {
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
        if (order.user_id !== req.user.id) throw new AppError('Not authorized', 403, 'FORBIDDEN');

        if (['shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'].includes(order.status)) {
            throw new AppError(`Cannot cancel order in '${order.status}' status`, 400, 'INVALID_STATE');
        }

        const oldStatus = order.status;
        order.status = 'cancelled';
        await order.save({ transaction: t });

        await OrderStatusHistory.create({
            order_id: order.id,
            status: 'cancelled',
            changed_by: req.user.id,
            note: 'User Cancelled Order'
        }, { transaction: t });

        // Handle stock return
        for (const item of order.order_items) {
            const product = await Product.findByPk(item.product_id, { lock: t.LOCK.UPDATE, transaction: t });
            if (product) {
                const oldStock = product.stock;
                product.stock += item.quantity;
                product.total_sold = Math.max(0, product.total_sold - item.quantity);
                await product.save({ transaction: t });

                await InventoryLog.create({
                    product_id: product.id,
                    stock_before: oldStock,
                    stock_after: product.stock,
                    change_amount: item.quantity,
                    reason: 'return',
                    reference_id: order.id,
                    reference_type: 'Order',
                    performed_by: req.user.id,
                    notes: `Stock returned from Cancelled Order ${order.human_id}`
                }, { transaction: t });
            }
        }

        return order;
    });

    res.status(200).json({ success: true, message: 'Order cancelled successfully', data: result });
});

// @desc    Download Order Invoice PDF
// @route   GET /api/v1/orders/:id/invoice
// @access  Private
exports.getInvoice = asyncHandler(async (req, res, next) => {
    const order = await Order.findByPk(req.params.id);

    if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
        throw new AppError('Not authorized', 403, 'FORBIDDEN');
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${order.human_id}.pdf`);

    await generateInvoicePDF(order, res);
});

// @desc    Update order status (Admin/System only)
// @route   PUT /api/v1/orders/:id/status
// @access  Private (Admin)
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
    const { status, note } = req.body;

    // Strict State Machine Map Allowed Next States
    const stateMap = {
        'confirmed': ['processing', 'cancelled'],
        'processing': ['shipped', 'cancelled'],
        'shipped': ['out_for_delivery', 'delivery_failed'],
        'out_for_delivery': ['delivered', 'delivery_failed'],
        'delivered': ['return_requested'],
        'return_requested': ['returned'],
        'delivery_failed': ['cancelled', 'shipped'], // Re-attempt or cancel
        'cancelled': [],
        'returned': []
    };

    const result = await sequelize.transaction(async (t) => {
        const order = await Order.findByPk(req.params.id, { lock: t.LOCK.UPDATE, transaction: t });

        if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');

        const allowedTransitions = stateMap[order.status] || [];

        if (!allowedTransitions.includes(status)) {
            throw new AppError(`Cannot jump from ${order.status} to ${status}`, 400, 'INVALID_TRANSITION');
        }

        order.status = status;
        await order.save({ transaction: t });

        await OrderStatusHistory.create({
            order_id: order.id,
            status: status,
            changed_by: req.user.id,
            note: note || `Status updated to ${status}`
        }, { transaction: t });

        return order;
    });

    // Fire off async SMS alert to customer
    if (result.shipping_mobile) {
        smsService.sendSMS(
            result.shipping_mobile,
            `Update regarding your order ${result.human_id}: The status is now ${status}.`
        );
    }

    res.status(200).json({ success: true, message: 'Order status updated', data: result });
});
