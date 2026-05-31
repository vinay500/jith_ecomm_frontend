const asyncHandler = require('../middleware/asyncHandler');
const { Order, OrderItem, Shipment, Address, OrderStatus, Warehouse, User } = require('../models');
const AppError = require('../utils/AppError');
const delhiveryService = require('../services/delhiveryService');

// @desc    Create Delhivery shipment for an order
// @route   POST /api/v1/shipments/:orderId/ship
// @access  Private/Admin
exports.createShipment = asyncHandler(async (req, res, next) => {
    const { orderId } = req.params;
    const { weight } = req.body;
    const action = 'ADMIN_SHIPMENT_CREATE';
    const mobile = req.user.mobile_number;

    logger.info(`START Admin shipment creation request. Body: ${JSON.stringify(req.body)}. ORDER_ID: ${orderId}, MOBILE: ${mobile}`, { action, mobile });

    const order = await Order.findByPk(orderId, {
        include: [
            { model: OrderItem, as: 'items' },
            { model: Address },
            { model: OrderStatus, attributes: ['status_name'] },
            { model: User, attributes: ['mobile_number'] }
        ]
    });

    if (!order) {
        logger.error(`FAILED Shipment create: Order not found. ORDER_ID: ${orderId}, MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
    }

    logger.info(`STEP Checking if shipment already exists for ORDER_ID: ${orderId}`, { action, mobile });
    const existing = await Shipment.findOne({ where: { order_id: orderId } });
    if (existing && existing.tracking_number) {
        logger.error(`FAILED Shipment create: Already exists. AWB: ${existing.tracking_number}, MOBILE: ${mobile}`, { action, mobile });
        throw new AppError(`Shipment already exists with AWB: ${existing.tracking_number}`, 400, 'SHIPMENT_EXISTS');
    }

    const addr = order.Address;
    if (!addr) {
        logger.error(`FAILED Shipment create: Missing shipping address. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Order has no shipping address', 400, 'NO_ADDRESS');
    }

    const warehouse = await Warehouse.findByPk(1);
    if (!warehouse) {
        logger.error(`FAILED Shipment create: Warehouse not configured.`, { action, mobile });
        throw new AppError('Warehouse not configured', 500);
    }

    logger.info(`STEP Preparing Delhivery API payload for ORDER_NUMBER: ${order.order_number}`, { action, mobile });
    const productsDesc = order.items.map(i =>
        `${i.product_name_snapshot || 'Product'} x${i.quantity}`
    ).join(', ');

    const isPrepaid = order.OrderStatus?.status_name !== 'placed' ||
        (order.payment_status_id && order.payment_status_id !== 1);

    logger.info(`STEP Calling Delhivery Service for AWB generation.`, { action, mobile });
    const result = await delhiveryService.createShipment({
        orderNumber: order.order_number,
        name: addr.name,
        phone: addr.phone,
        address: [addr.address_line1, addr.address_line2].filter(Boolean).join(', '),
        city: addr.city,
        state: addr.state,
        pincode: addr.pincode,
        country: addr.country || 'India',
        totalAmount: parseFloat(order.total_amount),
        paymentMode: isPrepaid ? 'Prepaid' : 'COD',
        codAmount: isPrepaid ? '' : parseFloat(order.total_amount),
        productsDesc,
        weight: weight || 500,
        quantity: order.items.reduce((sum, i) => sum + i.quantity, 0),
        returnAddress: warehouse.address_line1 || warehouse.location,
        returnCity: warehouse.city || '',
        returnState: warehouse.state || '',
        returnPin: warehouse.pincode || '',
        returnPhone: warehouse.phone || '',
        returnCountry: 'India',
        sellerName: warehouse.name
    });

    const pkg = result?.packages?.[0];
    const waybill = pkg?.waybill || null;
    const success = pkg?.status === 'Success' || !!waybill;

    if (!success) {
        const errorMsg = pkg?.remarks?.[0] || result?.rmk || 'Delhivery API failure';
        logger.error(`FAILED Delhivery API: ${errorMsg}. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError(errorMsg, 502, 'DELHIVERY_FAILED');
    }

    logger.info(`SUCCESS Delhivery shipment manifested. AWB: ${waybill}, MOBILE: ${mobile}`, { action, mobile });

    if (existing) {
        existing.tracking_number = waybill;
        existing.courier_partner = 'Delhivery';
        existing.courier_service = 'Surface';
        existing.shipment_status = 'manifested';
        existing.shipped_at = new Date();
        await existing.save();
    } else {
        await Shipment.create({
            order_id: orderId,
            courier_partner: 'Delhivery',
            courier_service: 'Surface',
            tracking_number: waybill,
            shipment_status: 'manifested',
            shipped_at: new Date(),
            weight_kg: (weight || 500) / 1000
        });
    }

    const shippedStatus = await OrderStatus.findOne({ where: { status_name: 'shipped' } });
    if (shippedStatus) {
        logger.info(`STEP Updating order status to 'shipped'. ORDER_ID: ${orderId}`, { action, mobile });
        order.status_id = shippedStatus.id;
        await order.save();
    }

    res.status(201).json({
        success: true,
        message: 'Shipment created successfully',
        data: {
            waybill,
            courier: 'Delhivery',
            labelUrl: delhiveryService.getShippingLabelUrl(waybill),
            delhiveryResponse: result
        }
    });
});


// @desc    Track a shipment
// @route   GET /api/v1/shipments/:orderId/track
// @access  Private
exports.trackShipment = asyncHandler(async (req, res, next) => {
    const { orderId } = req.params;
    const action = 'SHIPMENT_TRACK';
    const mobile = req.user.mobile_number;

    logger.info(`START Shipment tracking request. ORDER_ID: ${orderId}, MOBILE: ${mobile}`, { action, mobile });

    const shipment = await Shipment.findOne({ where: { order_id: orderId } });
    if (!shipment || !shipment.tracking_number) {
        logger.error(`FAILED Track: Shipment record not found. ORDER_ID: ${orderId}, MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('No shipment found for this order', 404, 'SHIPMENT_NOT_FOUND');
    }

    logger.info(`STEP Fetching order and verifying authorization.`, { action, mobile });
    const order = await Order.findByPk(orderId, {
        include: [{ model: User, attributes: ['id'] }]
    });
    if (!order) {
        logger.error(`FAILED Track: Order not found. ORDER_ID: ${orderId}, MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Order not found', 404);
    }

    if (order.user_id !== req.user.id && req.user.Role?.role_name !== 'admin') {
        logger.error(`FAILED Track: Unauthorized access attempt by user ${req.user.id}. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Not authorized', 403);
    }

    logger.info(`STEP Calling Delhivery tracking API. AWB: ${shipment.tracking_number}`, { action, mobile });
    const trackingData = await delhiveryService.trackShipment(shipment.tracking_number);

    if (trackingData.found && trackingData.status) {
        const statusMap = {
            'In Transit': 'in_transit',
            'Out For Delivery': 'out_for_delivery',
            'Delivered': 'delivered',
            'Pending': 'manifested',
            'Dispatched': 'in_transit',
            'RTO': 'rto'
        };
        const newStatus = statusMap[trackingData.status] || shipment.shipment_status;
        if (newStatus !== shipment.shipment_status) {
            logger.info(`STEP Updating local shipment status from ${shipment.shipment_status} to ${newStatus}`, { action, mobile });
            shipment.shipment_status = newStatus;
            if (trackingData.status === 'Delivered') {
                shipment.delivered_at = new Date();
            }
            await shipment.save();
        }
    }

    logger.info(`SUCCESS Tracking data fetched for AWB: ${shipment.tracking_number}. MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({
        success: true,
        data: {
            shipment: {
                id: shipment.id,
                waybill: shipment.tracking_number,
                courier: shipment.courier_partner,
                status: shipment.shipment_status,
                shippedAt: shipment.shipped_at,
                deliveredAt: shipment.delivered_at,
                labelUrl: delhiveryService.getShippingLabelUrl(shipment.tracking_number)
            },
            tracking: trackingData
        }
    });
});


// @desc    Cancel a shipment
// @route   POST /api/v1/shipments/:orderId/cancel
// @access  Private/Admin
exports.cancelShipment = asyncHandler(async (req, res, next) => {
    const { orderId } = req.params;

    const shipment = await Shipment.findOne({ where: { order_id: orderId } });
    if (!shipment || !shipment.tracking_number) {
        throw new AppError('No shipment found to cancel', 404, 'SHIPMENT_NOT_FOUND');
    }

    if (['delivered', 'rto'].includes(shipment.shipment_status)) {
        throw new AppError('Cannot cancel a delivered or RTO shipment', 400, 'INVALID_STATUS');
    }

    const result = await delhiveryService.cancelShipment(shipment.tracking_number);

    shipment.shipment_status = 'cancelled';
    await shipment.save();

    res.status(200).json({
        success: true,
        message: 'Shipment cancelled successfully',
        data: result
    });
});

// @desc    Check pincode serviceability
// @route   GET /api/v1/shipments/pincode/:pincode
// @access  Public
exports.checkPincode = asyncHandler(async (req, res, next) => {
    const { pincode } = req.params;
    const action = 'PINCODE_CHECK';
    const mobile = (req.user && req.user.mobile_number) || 'GUEST';

    logger.info(`START Pincode serviceability check. PINCODE: ${pincode}, MOBILE: ${mobile}`, { action, mobile });

    if (!pincode || pincode.length !== 6) {
        logger.error(`FAILED Pincode check: Invalid format ${pincode}`, { action, mobile });
        throw new AppError('Valid 6-digit pincode required', 400, 'INVALID_PINCODE');
    }

    logger.info(`STEP Calling Delhivery for pincode meta.`, { action, mobile });
    const data = await delhiveryService.checkPincodeServiceability(pincode);

    if (data.serviceable) {
        const originPincode = process.env.WAREHOUSE_PINCODE || '110001';
        logger.info(`STEP Serviceable. Fetching estimated TAT. ORIGIN: ${originPincode}, TARGET: ${pincode}`, { action, mobile });
        const tatData = await delhiveryService.getEstimatedTAT(originPincode, pincode);

        const expectedDate = tatData?.data?.expected_delivery_date || tatData?.data?.delivery_date;

        if (expectedDate) {
            data.expected_delivery_date = expectedDate;
        } else if (data.estimatedDays) {
            const date = new Date();
            date.setDate(date.getDate() + parseInt(data.estimatedDays));
            data.expected_delivery_date = date.toISOString().split('T')[0];
        }
    }

    logger.info(`SUCCESS Pincode check complete. SERVICEABLE: ${data.serviceable}, MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({
        success: true,
        data
    });
});

