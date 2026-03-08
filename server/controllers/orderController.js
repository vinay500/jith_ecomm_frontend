const asyncHandler = require('../middleware/asyncHandler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const inventoryService = require('../services/inventoryService');
const razorpayService = require('../services/razorpayService');
const logger = require('../utils/logger');

// @desc    Create new order
// @route   POST /api/v1/orders
// @access  Private
exports.addOrderItems = asyncHandler(async (req, res, next) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice
    } = req.body;

    if (orderItems && orderItems.length === 0) {
        return res.status(400).json({ success: false, error: 'No order items' });
    }

    // Create order object (initially as Pending)
    const order = new Order({
        orderItems,
        user: req.user.id,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        status: 'Pending'
    });

    if (paymentMethod === 'Razorpay') {
        // Create Razorpay Order
        try {
            const rzpOrder = await razorpayService.createRazorpayOrder(totalPrice, 'INR', order._id.toString());
            order.paymentResult = { id: rzpOrder.id };
            await order.save();
            res.status(201).json({ success: true, data: order, rzpOrder });
        } catch (error) {
            return res.status(500).json({ success: false, error: 'Failed to create payment order' });
        }
    } else {
        // COD Flow - Confirm immediately
        order.status = 'Confirmed';
        const createdOrder = await order.save();

        // Update inventory for each item
        for (const item of orderItems) {
            await inventoryService.updateStock(
                item.product,
                -item.qty,
                'ORDER',
                createdOrder._id,
                null,
                `Order Placed: ${createdOrder._id}`
            );
        }

        res.status(201).json({ success: true, data: createdOrder });
    }
});

// @desc    Verify Razorpay payment
// @route   POST /api/v1/orders/verify
// @access  Private
exports.verifyOrderPayment = asyncHandler(async (req, res, next) => {
    const { orderId, razorpayPaymentId, razorpaySignature, razorpayOrderId } = req.body;

    const isVerified = razorpayService.verifyPayment(razorpayOrderId, razorpayPaymentId, razorpaySignature);

    if (!isVerified) {
        return res.status(400).json({ success: false, error: 'Payment verification failed' });
    }

    const order = await Order.findById(orderId);

    if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'Confirmed';
    order.paymentResult = {
        id: razorpayPaymentId,
        status: 'success',
        update_time: Date.now().toString()
    };

    const updatedOrder = await order.save();

    // Update inventory
    for (const item of updatedOrder.orderItems) {
        await inventoryService.updateStock(
            item.product,
            -item.qty,
            'ORDER',
            updatedOrder._id,
            null,
            `Payment Success: ${updatedOrder._id}`
        );
    }

    res.status(200).json({ success: true, data: updatedOrder });
});

// @desc    Get order by ID
// @route   GET /api/v1/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
    }

    // Check ownership
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'delivery') {
        return res.status(401).json({ success: false, error: 'Not authorized' });
    }

    res.status(200).json({ success: true, data: order });
});

// @desc    Get logged in user orders
// @route   GET /api/v1/orders/myorders
// @access  Private
exports.getMyOrders = asyncHandler(async (req, res, next) => {
    const orders = await Order.find({ user: req.user.id }).sort('-createdAt');
    res.status(200).json({ success: true, data: orders });
});

// @desc    Get all orders
// @route   GET /api/v1/orders
// @access  Private/Admin
exports.getOrders = asyncHandler(async (req, res, next) => {
    const orders = await Order.find({}).populate('user', 'id name').sort('-createdAt');
    res.status(200).json({ success: true, data: orders });
});

// @desc    Update order status (Admin/Delivery)
// @route   PUT /api/v1/orders/:id/status
// @access  Private (Admin/Delivery)
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const { status, deliveryProof } = req.body;

    // Role validation
    if (req.user.role === 'delivery' && !['Shipped', 'Out For Delivery', 'Delivered'].includes(status)) {
        return res.status(403).json({ success: false, error: 'Delivery boy can only update specific delivery statuses' });
    }

    const oldStatus = order.status;
    order.status = status;

    if (status === 'Delivered') {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
        order.deliveryProof = deliveryProof;
    }

    // Handle stock return if cancelled after confirmation
    if (status === 'Cancelled' && ['Confirmed', 'Shipped', 'Out For Delivery'].includes(oldStatus)) {
        for (const item of order.orderItems) {
            await inventoryService.updateStock(
                item.product,
                item.qty,
                'CANCEL',
                order._id,
                req.user.id,
                `Order Cancelled: ${order._id}`
            );
        }
    }

    const updatedOrder = await order.save();

    res.status(200).json({ success: true, data: updatedOrder });
});

// @desc    Cancel order (User)
// @route   PUT /api/v1/orders/:id/cancel
// @access  Private
exports.cancelOrder = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
        return res.status(401).json({ success: false, error: 'Not authorized' });
    }

    if (['Shipped', 'Out For Delivery', 'Delivered', 'Cancelled'].includes(order.status)) {
        return res.status(400).json({ success: false, error: `Cannot cancel order in '${order.status}' status` });
    }

    const oldStatus = order.status;
    order.status = 'Cancelled';

    // Handle stock return if it was confirmed
    if (oldStatus === 'Confirmed') {
        for (const item of order.orderItems) {
            await inventoryService.updateStock(
                item.product,
                item.qty,
                'CANCEL',
                order._id,
                req.user.id,
                `User Cancelled Order: ${order._id}`
            );
        }
    }

    await order.save();

    res.status(200).json({ success: true, message: 'Order cancelled successfully' });
});
