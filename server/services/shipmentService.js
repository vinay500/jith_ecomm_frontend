const { Order, OrderItem, Address, User, ProductVariant, Shipment, Product, Warehouse, Payment, PaymentMethod } = require('../models');
const delhiveryService = require('./delhiveryService');
const logger = require('../utils/logger').createServiceLogger('shipment');

/**
 * Generates a shipment and records it in the DB once payment is confirmed.
 * Designed to be idempotent.
 * @param {number} orderId - ID of the Order
 * @param {object} t - Sequelize transaction object
 */
exports.processOrderShipment = async (orderId, t) => {
    try {
        // Check if shipment already exists
        const existingShipment = await Shipment.findOne({
            where: { order_id: orderId },
            transaction: t
        });

        if (existingShipment) {
            logger.info(`Shipment already exists for order ID ${orderId}. Skipping.`);
            return existingShipment;
        }

        // Fetch Order with relations
        const order = await Order.findByPk(orderId, {
            include: [
                { model: Address },
                { model: User },
                { model: Payment, include: [{ model: PaymentMethod }] },
                {
                    model: OrderItem, as: 'items',
                    include: [{
                        model: ProductVariant,
                        include: [{ model: Product, as: 'product' }]
                    }]
                }
            ],
            transaction: t
        });

        if (!order) throw new Error(`Order ${orderId} not found`);

        // Fetch Warehouse - Use the one configured as pickup location or the first one
        const pickupLocationName = process.env.DELHIVERY_PICKUP_LOCATION || 'Main Warehouse';
        const warehouse = await Warehouse.findOne({
            where: { name: pickupLocationName },
            transaction: t
        }) || await Warehouse.findOne({ transaction: t });

        if (!warehouse) throw new Error('No warehouse found for shipment pickup information');

        let totalWeightGrams = 0;
        let productsDescArr = [];
        let totalQty = 0;
        let maxHeight = 0;
        let maxWidth = 0;
        let maxLength = 0;
        let hsnCode = '';

        for (const item of order.items || []) {
            const variant = item.ProductVariant;
            const product = variant?.product;

            // Weight calculation
            const weightKg = variant?.weight ? parseFloat(variant.weight) : 0.5;
            totalWeightGrams += (weightKg * 1000 * item.quantity);

            // Description
            productsDescArr.push(item.product_name_snapshot);
            totalQty += item.quantity;

            // Dimensions (Aggregate max)
            if (product) {
                maxHeight = Math.max(maxHeight, parseFloat(product.shipment_height || 0));
                maxWidth = Math.max(maxWidth, parseFloat(product.shipment_width || 0));
                maxLength = Math.max(maxLength, parseFloat(product.shipment_length || 0));
                if (!hsnCode) hsnCode = product.hsn_code;
            }
        }

        if (totalWeightGrams === 0) totalWeightGrams = 500;
        // Default dimensions if missing
        if (maxHeight === 0) maxHeight = 10;
        if (maxWidth === 0) maxWidth = 10;
        if (maxLength === 0) maxLength = 10;

        const address = order.Address;
        const paymentMethodName = order.Payment?.PaymentMethod?.name || 'Prepaid';
        const isCOD = paymentMethodName.toUpperCase() === 'COD';

        const shipmentParams = {
            orderNumber: order.order_number,
            name: address ? address.name : order.User.name,
            phone: address ? address.phone : order.User.mobile_number,
            address: address ? `${address.address_line1} ${address.address_line2 || ''}`.trim() : '',
            city: address ? address.city : '',
            state: address ? address.state : '',
            pincode: address ? address.pincode : '',
            country: address ? address.country : 'India',
            totalAmount: order.total_amount,
            paymentMode: isCOD ? 'COD' : 'Prepaid',
            codAmount: isCOD ? order.total_amount : 0,
            productsDesc: productsDescArr.join(', ').substring(0, 200),
            weight: totalWeightGrams,
            quantity: totalQty,
            // Warehouse / Return info
            returnName: warehouse.contact_name || warehouse.name,
            returnAddress: `${warehouse.address_line1}, ${warehouse.location}`.trim(),
            returnCity: warehouse.city,
            returnState: warehouse.state,
            returnPin: warehouse.pincode,
            returnPhone: warehouse.phone,
            sellerName: warehouse.contact_name || warehouse.name,
            pickupLocationName: warehouse.name,
            // Product info
            hsnCode: hsnCode,
            height: maxHeight,
            width: maxWidth,
            length: maxLength,
            shippingMode: 'Surface'
        };

        const delhiveryRes = await delhiveryService.createShipment(shipmentParams);
        const packageData = delhiveryRes?.packages?.[0] || {};
        const waybill = packageData.waybill || delhiveryRes?.waybill;

        if (!waybill) {
            logger.error('Delhivery failed to return waybill', { response: delhiveryRes });
            throw new Error('Delhivery did not return a waybill');
        }

        const newShipment = await Shipment.create({
            order_id: order.id,
            courier_partner: 'Delhivery',
            tracking_number: waybill,
            waybill: waybill,
            shipment_status: 'pending',
            shipping_mode: shipmentParams.shippingMode,
            payment_mode: shipmentParams.paymentMode,
            estimated_weight_gm: totalWeightGrams,
            pickup_location_name: warehouse.name,
            delhivery_response: delhiveryRes,
            label_url: delhiveryService.getShippingLabelUrl(waybill)
        }, { transaction: t });

        logger.info(`Shipment row created for Order ID ${orderId} with Waybill ${waybill}`);
        return newShipment;

    } catch (err) {
        logger.error(`Error processing shipment for Order ${orderId}: ${err.message}`);
        // We throw so the calling transaction can gracefully handle or fail
        throw err;
    }
};
