const asyncHandler = require('../middleware/asyncHandler');
const { Order, Product, OrderStatusHistory, sequelize } = require('../models');
const AppError = require('../utils/AppError');

// @desc    Get all orders assigned to logged in delivery boy
// @route   GET /api/v1/delivery/orders
// @access  Private/Delivery
exports.getAssignedOrders = asyncHandler(async (req, res, next) => {
    // Only return assigned orders that are not fully closed (shipped, out_for_delivery, delivery_failed)
    const orders = await Order.findAll({
        where: {
            delivery_boy_id: req.user.id,
            status: ['shipped', 'out_for_delivery', 'delivery_failed']
        },
        attributes: [
            'human_id', 'status', 'payment_method', 'total_amount',
            'shipping_full_name', 'shipping_line1', 'shipping_line2',
            'shipping_city', 'shipping_state', 'shipping_pincode', 'shipping_mobile',
            'notes'
        ],
        order: [['created_at', 'ASC']]
    });

    res.status(200).json({ success: true, data: orders });
});

// @desc    Update delivery status and attach proof
// @route   PUT /api/v1/delivery/orders/:humanId/status
// @access  Private/Delivery
exports.updateDeliveryStatus = asyncHandler(async (req, res, next) => {
    const { status, delivery_proof_image, note } = req.body;

    // Delivery agent can only advance these specific statuses locally
    if (!['out_for_delivery', 'delivered', 'delivery_failed'].includes(status)) {
        throw new AppError('Invalid status update for delivery agent', 400, 'INVALID_TRANSITION');
    }

    if (status === 'delivered' && !delivery_proof_image) {
        throw new AppError('Delivery proof image URL is required when marking as delivered', 400, 'PROOF_REQUIRED');
    }

    const result = await sequelize.transaction(async (t) => {
        // Enforce DB-level row isolation, proving this is assigned to THIS driver
        const order = await Order.findOne({
            where: {
                human_id: req.params.humanId,
                delivery_boy_id: req.user.id
            },
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!order) {
            throw new AppError('Order not found or not assigned to you', 404, 'ORDER_NOT_FOUND');
        }

        // Validate basic flow transition
        if (order.status === 'delivered') {
            throw new AppError('Order is already delivered', 400, 'INVALID_STATE');
        }

        order.status = status;
        if (delivery_proof_image) {
            order.delivery_proof_image = delivery_proof_image;
        }
        await order.save({ transaction: t });

        await OrderStatusHistory.create({
            order_id: order.id,
            status: status,
            changed_by: req.user.id,
            note: note || `Delivery agent marked as ${status}`
        }, { transaction: t });

        return order;
    });

    res.status(200).json({ success: true, message: 'Status updated', data: result });
});
