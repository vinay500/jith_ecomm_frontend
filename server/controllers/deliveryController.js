const asyncHandler = require('../middleware/asyncHandler');
const { Order, Shipment, OrderStatusHistory, OrderStatus, sequelize } = require('../models');
const AppError = require('../utils/AppError');

// Helper to get master ID
const getMasterId = async (ModelObj, field, value) => {
    let record = await ModelObj.findOne({ where: { [field]: value } });
    if (!record) record = await ModelObj.create({ [field]: value });
    return record.id;
};

// @desc    Get all active shipments for delivery personnel
// @route   GET /api/v1/delivery/orders
// @access  Private/Delivery
exports.getAssignedOrders = asyncHandler(async (req, res, next) => {
    // Return all shipments currently out for delivery or shipped
    const orders = await Order.findAll({
        include: [
            {
                model: OrderStatus,
                where: { status_name: ['shipped', 'out_for_delivery', 'delivery_failed'] }
            },
            {
                model: Shipment
            },
            {
                model: require('../models/Address')
            }
        ],
        attributes: ['order_number', 'total_amount', 'shipping_amount'],
        order: [['created_at', 'ASC']]
    });

    res.status(200).json({ success: true, data: orders });
});

// @desc    Update delivery status and attach proof
// @route   PUT /api/v1/delivery/orders/:orderNumber/status
// @access  Private/Delivery
exports.updateDeliveryStatus = asyncHandler(async (req, res, next) => {
    const { status_name, delivery_proof_image, note } = req.body;

    // Delivery agent can only advance these specific statuses locally
    if (!['out_for_delivery', 'delivered', 'delivery_failed'].includes(status_name)) {
        throw new AppError('Invalid status update for delivery agent', 400, 'INVALID_TRANSITION');
    }

    const result = await sequelize.transaction(async (t) => {
        const order = await Order.findOne({
            where: { order_number: req.params.orderNumber },
            include: [{ model: OrderStatus }],
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!order) {
            throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
        }

        if (order.OrderStatus.status_name === 'delivered') {
            throw new AppError('Order is already delivered', 400, 'INVALID_STATE');
        }

        const newStatusId = await getMasterId(OrderStatus, 'status_name', status_name);
        order.status_id = newStatusId;
        await order.save({ transaction: t });

        // Update Shipment if exists
        const shipment = await Shipment.findOne({ where: { order_id: order.id }, transaction: t });
        if (shipment) {
            shipment.shipment_status = status_name;
            if (status_name === 'delivered') shipment.delivered_at = new Date();
            await shipment.save({ transaction: t });
        }

        await OrderStatusHistory.create({
            order_id: order.id,
            status_id: newStatusId,
            updated_by_id: req.user.id,
            notes: note || `Delivery agent marked as ${status_name}`
        }, { transaction: t });

        return order;
    });

    res.status(200).json({ success: true, message: 'Status updated', data: result });
});
