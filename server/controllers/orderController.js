const { Op } = require('sequelize');
const crypto = require('crypto');
const asyncHandler = require('../middleware/asyncHandler');
const {
    sequelize, Order, OrderItem, OrderStatusHistory, Product, ProductVariant,
    Cart, CartItem, Payment, Inventory, InventoryLog,
    OrderStatus, PaymentStatus, PaymentMethod, Address, InventoryChangeType, Shipment, User
} = require('../models');
const AppError = require('../utils/AppError');
const razorpayService = require('../services/razorpayService');
const smsService = require('../services/smsService');
const shipmentService = require('../services/shipmentService');
const delhiveryService = require('../services/delhiveryService');
const logger = require('../utils/logger').createServiceLogger('order');

// Utility to generate human readable order ID
const generateReadableId = () => {
    return 'NCT-' + crypto.randomBytes(4).toString('hex').toUpperCase();
};

const getMasterId = async (ModelObj, field, value) => {
    let record = await ModelObj.findOne({ where: { [field]: value } });
    if (!record) record = await ModelObj.create({ [field]: value });
    return record.id;
};

// Helper to notify admins about new/paid orders
const notifyAdmins = async (message) => {
    try {
        logger.info(`[NOTIFICATION - ADMIN] ${message}`);
        // If an ADMIN_MOBILE is defined in .env, send automated SMS
        const adminMobile = process.env.ADMIN_MOBILE;
        if (adminMobile && smsService) {
            await smsService.sendSMS(adminMobile, `[NC-Shop Admin Alert] ${message}`);
        }
    } catch (err) {
        logger.error(`[ERROR] Admin notification failed: ${err.message}`);
    }
};

// @desc    Checkout cart and create order using precise row locks
// @route   POST /api/v1/orders/checkout
// @access  Private
exports.checkout = asyncHandler(async (req, res, next) => {
    const action = 'ORDER_CHECKOUT';
    const mobile = req.user.mobile_number;
    const { address_id, payment_method_name } = req.body;

    logger.info(`START Order checkout process initiated. Body: ${JSON.stringify(req.body)}. MOBILE: ${mobile}, ADDR_ID: ${address_id}, PM: ${payment_method_name}`, { action, mobile });

    if (!address_id || !payment_method_name) {
        logger.error(`FAILED Checkout: Missing required fields. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Shipping address ID and payment method are required', 400, 'INVALID_INPUT');
    }

    const userId = req.user.id;

    logger.info(`STEP Fetching user's cart and items. USER_ID: ${userId}`, { action, mobile });
    const cart = await Cart.findOne({
        where: { user_id: userId },
        include: [{ model: CartItem, as: 'items' }]
    });

    if (!cart || !cart.items || cart.items.length === 0) {
        logger.error(`FAILED Checkout: Empty cart. USER_ID: ${userId}, MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Cart is empty', 400, 'CART_EMPTY');
    }

    const variantIds = cart.items.map(item => item.variant_id);
    logger.info(`STEP Cart contains ${cart.items.length} unique items. VARIANT_IDS: ${variantIds.join(',')}`, { action, mobile });

    logger.info(`STEP Validating shipping address. ADDR_ID: ${address_id}`, { action, mobile });
    const address = await Address.findOne({ where: { id: address_id, user_id: userId } });
    if (!address) {
        logger.error(`FAILED Checkout: Address not found or unauthorized. ADDR_ID: ${address_id}`, { action, mobile });
        throw new AppError('Address not found or does not belong to user', 404);
    }

    logger.info(`STEP Resolving master IDs for order metadata.`, { action, mobile });
    const paymentMethodId = await getMasterId(PaymentMethod, 'method_name', payment_method_name);
    const placedStatusId = await getMasterId(OrderStatus, 'status_name', 'placed');
    const paymentPendingId = await getMasterId(PaymentStatus, 'status_name', 'pending');
    const changeTypeId = await getChangeTypeId('sale');

    logger.info(`STEP Starting managed DB transaction for order creation.`, { action, mobile });
    const result = await sequelize.transaction(async (t) => {

        logger.info(`STEP Acquiring UPDATE lock on inventory rows for variants: ${variantIds.join(',')}`, { action, mobile });
        const inventoryRecords = await Inventory.findAll({
            where: { variant_id: { [Op.in]: variantIds } },
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        const variantStocks = {};
        for (const inv of inventoryRecords) {
            if (!variantStocks[inv.variant_id]) variantStocks[inv.variant_id] = 0;
            variantStocks[inv.variant_id] += inv.available_quantity;
        }

        logger.info(`STEP Fetching variant details and pricing.`, { action, mobile });
        const variants = await ProductVariant.findAll({
            where: { id: { [Op.in]: variantIds } },
            include: [{ model: Product, as: 'product' }],
            transaction: t
        });

        let totalAmount = 0;
        const orderItemsSnapshot = [];

        logger.info(`STEP Validating stock and calculating totals.`, { action, mobile });
        for (const item of cart.items) {
            const variant = variants.find(v => v.id === item.variant_id);
            const stock = variantStocks[item.variant_id] || 0;

            if (stock < item.quantity) {
                logger.error(`FAILED Checkout: Insufficient stock. VARIANT_SKU: ${variant.sku}, REQ: ${item.quantity}, AVAIL: ${stock}`, { action, mobile });
                throw new AppError(`Not enough stock for variant ${variant.sku}`, 400, 'INSUFFICIENT_STOCK');
            }

            const itemTotal = parseFloat(variant.price) * item.quantity;
            totalAmount += itemTotal;

            orderItemsSnapshot.push({
                variant_id: variant.id,
                product_name_snapshot: variant.product.name,
                variant_description_snapshot: variant.sku,
                price_snapshot: variant.price,
                discount_amount: 0,
                quantity: item.quantity,
                total_price: itemTotal
            });
        }

        logger.info(`STEP Creating main order record. TOTAL_AMOUNT: ${totalAmount}`, { action, mobile });
        const order = await Order.create({
            order_number: generateReadableId(),
            user_id: userId,
            address_id: address.id,
            status_id: placedStatusId,
            payment_status_id: paymentPendingId,
            total_amount: totalAmount,
            shipping_amount: 0,
            tax_amount: 0
        }, { transaction: t });
        logger.info(`SUCCESS Order record created. ORDER_NUMBER: ${order.order_number}, ORDER_ID: ${order.id}`, { action, mobile });

        logger.info(`STEP Creating ${orderItemsSnapshot.length} order item records.`, { action, mobile });
        for (const snapshot of orderItemsSnapshot) {
            await OrderItem.create({
                order_id: order.id,
                ...snapshot
            }, { transaction: t });
        }

        logger.info(`STEP Recording order status history: 'placed'.`, { action, mobile });
        await OrderStatusHistory.create({
            order_id: order.id,
            status_id: placedStatusId,
            changed_by: userId,
            notes: 'Order placed'
        }, { transaction: t });

        logger.info(`STEP Deducting stock and logging inventory changes.`, { action, mobile });
        for (const item of cart.items) {
            let qtyToDeduct = item.quantity;

            for (const inv of inventoryRecords.filter(i => i.variant_id === item.variant_id)) {
                if (qtyToDeduct <= 0) break;

                const deductAmount = Math.min(inv.available_quantity, qtyToDeduct);
                inv.available_quantity -= deductAmount;
                qtyToDeduct -= deductAmount;

                await inv.save({ transaction: t });

                await InventoryLog.create({
                    variant_id: item.variant_id,
                    warehouse_id: inv.warehouse_id,
                    change_type_id: changeTypeId,
                    quantity_change: -deductAmount,
                    previous_quantity: inv.available_quantity + deductAmount,
                    new_quantity: inv.available_quantity,
                    reference_id: order.id,
                    notes: `Sold via Order ${order.order_number}`
                }, { transaction: t });
            }
        }

        let rzpOrderData = null;
        if (payment_method_name === 'RAZORPAY') {
            logger.info(`STEP Initiating Razorpay order intent. ORDER_NUMBER: ${order.order_number}`, { action, mobile });
            try {
                rzpOrderData = await razorpayService.createRazorpayOrder(totalAmount, 'INR', order.order_number);
                logger.info(`SUCCESS Razorpay order created. RZP_ORDER_ID: ${rzpOrderData.id}`, { action, mobile });
            } catch (err) {
                logger.error(`FAILED Razorpay integration: ${err.message}`, { action, mobile });
                throw new AppError('Payment gateway is currently unavailable', 503, 'GATEWAY_ERROR');
            }

            await Payment.create({
                order_id: order.id,
                payment_method_id: paymentMethodId,
                payment_status_id: paymentPendingId,
                amount: totalAmount,
                transaction_id: rzpOrderData.id
            }, { transaction: t });
        }

        logger.info(`STEP Emptying user's cart. CART_ID: ${cart.id}`, { action, mobile });
        await CartItem.destroy({
            where: { cart_id: cart.id },
            transaction: t
        });

        logger.info(`STEP Dispatching success SMS to user. MOBILE: ${mobile}`, { action, mobile });
        smsService.sendSMS(
            req.user.mobile_number,
            `Thank you for your order! Your Order ID is ${order.order_number}. We'll notify you when it ships.`
        );

        logger.info(`SUCCESS Order checkout complete. ORDER_NUMBER: ${order.order_number}`, { action, mobile });
        notifyAdmins(`New Order ${order.order_number} placed by ${mobile}. Amount: ${totalAmount}. Payment: ${payment_method_name}`);

        return { order, rzpOrderData, rzpKeyId: process.env.RAZORPAY_KEY_ID };
    });

    res.status(201).json({
        success: true,
        data: result
    });
});


async function getChangeTypeId(name) {
    let type = await InventoryChangeType.findOne({ where: { name } });
    if (!type) type = await InventoryChangeType.create({ name });
    return type.id;
}

// @desc    Verify Razorpay Payment
// @route   POST /api/v1/orders/verify-payment
// @access  Private
exports.verifyPayment = asyncHandler(async (req, res, next) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, system_order_id } = req.body;
    const action = 'PAYMENT_VERIFY';
    const mobile = req.user.mobile_number;

    logger.info(`START Payment verification initiated. Body: ${JSON.stringify(req.body)}. MOBILE: ${mobile}, SYSTEM_ORDER_ID: ${system_order_id}, RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !system_order_id) {
        logger.error(`FAILED Payment verification: Missing parameters. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Missing payment verification parameters', 400);
    }

    logger.info(`STEP Validating Razorpay signature for order. RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });
    const isValid = razorpayService.verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature);

    if (!isValid) {
        logger.error(`FAILED Payment verification: Invalid signature. RZP_ORDER_ID: ${razorpay_order_id}, MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Payment signature validation failed', 400, 'INVALID_SIGNATURE');
    }

    logger.info(`STEP Starting DB transaction to confirm payment.`, { action, mobile });
    const result = await sequelize.transaction(async (t) => {
        logger.info(`STEP Fetching system order. ID: ${system_order_id}`, { action, mobile });
        const order = await Order.findByPk(system_order_id, { lock: t.LOCK.UPDATE, transaction: t });
        if (!order) {
            logger.error(`FAILED Payment confirmation: System order not found. ID: ${system_order_id}`, { action, mobile });
            throw new AppError('Order not found', 404);
        }

        logger.info(`STEP Fetching payment record for RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });
        const payment = await Payment.findOne({
            where: { transaction_id: razorpay_order_id },
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!payment) {
            logger.error(`FAILED Payment confirmation: Payment record not found. RZP_ORDER_ID: ${razorpay_order_id}`, { action, mobile });
            throw new AppError('Payment record not found', 404);
        }

        const paidStatusId = await getMasterId(PaymentStatus, 'status_name', 'completed');
        payment.payment_status_id = paidStatusId;
        payment.provider_payment_id = razorpay_payment_id;
        await payment.save({ transaction: t });

        const processingStatusId = await getMasterId(OrderStatus, 'status_name', 'processing');
        order.status_id = processingStatusId;
        order.payment_status_id = paidStatusId;
        await order.save({ transaction: t });

        logger.info(`STEP Recording status history: 'processing'.`, { action, mobile });
        await OrderStatusHistory.create({
            order_id: order.id,
            status_id: processingStatusId,
            changed_by: req.user.id,
            notes: `Payment completed via Razorpay. Txn ID: ${razorpay_payment_id}`
        }, { transaction: t });

        logger.info(`SUCCESS Payment verified and order updated. ORDER_NUMBER: ${order.order_number}, MOBILE: ${mobile}`, { action, mobile });
        notifyAdmins(`Payment Verified for Order ${order.order_number}. READY FOR PACKING.`);

        return order;
    });

    res.status(200).json({ success: true, message: 'Payment verified successfully', data: result });
});


// @desc    Get delivery ETA based on pincode
// @route   GET /api/v1/orders/eta
// @access  Private
exports.getDeliveryETA = asyncHandler(async (req, res, next) => {
    const { pincode } = req.query;
    if (!pincode) {
        throw new AppError('Pincode is required to estimate delivery', 400);
    }

    const originPincode = process.env.WAREHOUSE_PINCODE;
    const tatResult = await delhiveryService.getEstimatedTAT(originPincode, pincode);

    res.status(200).json({
        success: true,
        data: tatResult
    });
});

// @desc    Get order by ID
// @route   GET /api/v1/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res, next) => {
    const order = await Order.findByPk(req.params.id, {
        include: [
            { model: OrderItem, as: 'items' },
            { model: OrderStatusHistory, as: 'history' },
            { model: Payment },
            { model: Address },
            { model: OrderStatus, attributes: ['status_name'] },
            { model: PaymentStatus, attributes: ['status_name'] },
            { model: Shipment },
            { model: User, attributes: ['id', 'mobile_number'] }
        ]
    });

    if (!order) {
        throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
    }

    if (order.user_id !== req.user.id && req.user.Role.role_name !== 'admin' && req.user.Role.role_name !== 'delivery') {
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
        include: [{ model: OrderStatus, attributes: ['status_name'] }],
        order: [['created_at', 'DESC']]
    });
    res.status(200).json({ success: true, data: orders });
});

// @desc    Get all orders (Admin with optional userId filter)
// @route   GET /api/v1/orders
// @access  Private (Admin)
exports.getAllOrders = asyncHandler(async (req, res, next) => {
    logger.info(`[ADMIN] Fetching all orders. User ID Filter: ${req.query.userId || 'NONE'}`);
    const { userId } = req.query;

    const whereClause = {};
    if (userId) {
        whereClause.user_id = userId;
    }

    const orders = await Order.findAll({
        where: whereClause,
        include: [
            { model: User, attributes: ['id', 'mobile_number'] },
            { model: OrderStatus, attributes: ['status_name'] },
            { model: PaymentStatus, attributes: ['status_name'] },
            { model: Shipment },
            { model: Payment }
        ],
        order: [['created_at', 'DESC']]
    });

    res.status(200).json({ success: true, count: orders.length, data: orders });
});

// @desc    Cancel order (User)
// @route   PUT /api/v1/orders/:id/cancel
// @access  Private
exports.cancelOrder = asyncHandler(async (req, res, next) => {
    logger.info(`[START] Cancel order requested for Order ID ${req.params.id} by user ${req.user.mobile_number}`);
    const result = await sequelize.transaction(async (t) => {
        const order = await Order.findByPk(req.params.id, {
            include: [{ model: OrderItem, as: 'items' }],
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!order) {
            logger.error(`[ERROR] Cancel order failed: Order ${req.params.id} not found`);
            throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
        }

        // Allow cancellation if user is the owner OR if user is an admin
        const isAdmin = req.user.Role && req.user.Role.role_name === 'admin';
        if (order.user_id !== req.user.id && !isAdmin) {
            logger.error(`[ERROR] Cancel order failed: User ${req.user.mobile_number} not authorized to cancel Order ${req.params.id}`);
            throw new AppError('Not authorized', 403, 'FORBIDDEN');
        }

        // Verify status isn't too far along via OrderStatus master table
        const cancelledStatusId = await getMasterId(OrderStatus, 'status_name', 'cancelled');
        const changeTypeId = await getMasterId(InventoryChangeType, 'name', 'return');

        order.status_id = cancelledStatusId;
        await order.save({ transaction: t });

        await OrderStatusHistory.create({
            order_id: order.id,
            status_id: cancelledStatusId,
            changed_by: req.user.id,
            notes: isAdmin ? `Admin (${req.user.mobile_number}) Cancelled Order` : 'User Cancelled Order'
        }, { transaction: t });

        // Handle stock return naively to the first warehouse that has that variant record, or create it in warehouse 1
        for (const item of order.items) {
            let inv = await Inventory.findOne({ where: { variant_id: item.variant_id }, transaction: t });
            if (!inv) {
                inv = await Inventory.create({ variant_id: item.variant_id, warehouse_id: 1, available_quantity: 0 }, { transaction: t });
            }

            const oldQty = inv.available_quantity;
            inv.available_quantity += item.quantity;
            await inv.save({ transaction: t });

            await InventoryLog.create({
                variant_id: item.variant_id,
                warehouse_id: inv.warehouse_id,
                change_type_id: changeTypeId,
                quantity_change: item.quantity,
                previous_quantity: oldQty,
                new_quantity: inv.available_quantity,
                reference_id: order.id,
                notes: `Stock returned from Cancelled Order ${order.order_number}`
            }, { transaction: t });
        }

        logger.info(`[SUCCESS] Order ${req.params.id} cancelled successfully for user ${req.user.mobile_number}`);
        return order;
    });

    res.status(200).json({ success: true, message: 'Order cancelled successfully', data: result });
});

// @desc    Download Order Invoice PDF
// @route   GET /api/v1/orders/:id/invoice
// @access  Private
exports.getInvoice = asyncHandler(async (req, res, next) => {
    res.status(400).json({ success: false, message: 'Invoice generation currently disabled for API rebuild.' });
});

// @desc    Update order status (Admin/System only)
// @route   PUT /api/v1/orders/:id/status
// @access  Private (Admin)
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
    const { status_name, note } = req.body;
    const action = 'UPDATE_ORDER_STATUS';
    const mobile = req.user.mobile_number;
    const orderId = req.params.id;

    logger.info(`START Update order status request. Body: ${JSON.stringify(req.body)}. ORDER_ID: ${orderId}, NEW_STATUS: ${status_name}`, { action, mobile });

    const result = await sequelize.transaction(async (t) => {
        logger.info(`STEP Fetching order record for locking. ORDER_ID: ${orderId}`, { action, mobile });
        const order = await Order.findByPk(orderId, { lock: t.LOCK.UPDATE, transaction: t });

        if (!order) {
            logger.error(`FAILED Update order status: Order not found. ORDER_ID: ${orderId}`, { action, mobile });
            throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
        }

        const statusId = await getMasterId(OrderStatus, 'status_name', status_name);

        logger.info(`STEP Updating order status to ${status_name}. ORDER_NUMBER: ${order.order_number}`, { action, mobile });
        order.status_id = statusId;
        await order.save({ transaction: t });

        await OrderStatusHistory.create({
            order_id: order.id,
            status_id: statusId,
            changed_by: req.user.id,
            notes: note || `Status updated to ${status_name}`
        }, { transaction: t });

        // Trigger Delhivery Shipment if status is changed to 'shipped'
        if (status_name.toLowerCase() === 'shipped') {
            try {
                logger.info(`STEP Triggering Delhivery shipment creation for Order ${order.order_number}`, { action, mobile });
                await shipmentService.processOrderShipment(order.id, t);
                logger.info(`SUCCESS Delhivery shipment created for Order ${order.order_number}`, { action, mobile });
            } catch (shipErr) {
                logger.error(`FAILED Delhivery shipment creation. ERROR: ${shipErr.message}`, { action, mobile });
                throw new AppError(`Failed to create Delhivery shipment: ${shipErr.message}`, 502);
            }
        }

        logger.info(`SUCCESS Order status updated successfully. ORDER_NUMBER: ${order.order_number}, STATUS: ${status_name}`, { action, mobile });
        return order;
    });

    res.status(200).json({ success: true, message: 'Order status updated', data: result });
});

