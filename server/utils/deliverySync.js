const { Shipment, Order, OrderStatus } = require('../models');
const delhiveryService = require('../services/delhiveryService');
const logger = require('../utils/logger').createServiceLogger('delivery-sync');

/**
 * Syncs tracking status from Delhivery for all active shipments.
 * Designed to be run periodically (e.g., via cron or setInterval).
 */
const syncShipmentStatuses = async () => {
    logger.info('[START] Syncing active shipment statuses from Delhivery');

    try {
        // Find shipments that are not delivered, cancelled, or rto
        const activeShipments = await Shipment.findAll({
            where: {
                shipment_status: ['pending', 'manifested', 'in_transit', 'out_for_delivery']
            }
        });

        if (activeShipments.length === 0) {
            logger.info('No active shipments found to sync.');
            return;
        }

        const statusMap = {
            'In Transit': 'in_transit',
            'Out For Delivery': 'out_for_delivery',
            'Delivered': 'delivered',
            'Pending': 'manifested',
            'Dispatched': 'in_transit',
            'RTO': 'rto',
            'Cancelled': 'cancelled'
        };

        for (const shipment of activeShipments) {
            try {
                if (!shipment.tracking_number) continue;

                const trackingData = await delhiveryService.trackShipment(shipment.tracking_number);

                if (trackingData.found && trackingData.status) {
                    const newStatus = statusMap[trackingData.status];

                    if (newStatus && newStatus !== shipment.shipment_status) {
                        logger.info(`Updating Order ${shipment.order_id} status: ${shipment.shipment_status} -> ${newStatus}`);

                        shipment.shipment_status = newStatus;
                        if (newStatus === 'delivered') {
                            shipment.delivered_at = new Date();
                        }
                        await shipment.save();

                        // Optionally update Order status as well if it reaches delivered
                        if (newStatus === 'delivered') {
                            const deliveredOrderStatus = await OrderStatus.findOne({ where: { status_name: 'delivered' } });
                            if (deliveredOrderStatus) {
                                await Order.update(
                                    { status_id: deliveredOrderStatus.id },
                                    { where: { id: shipment.order_id } }
                                );
                            }
                        }
                    }
                }
            } catch (err) {
                logger.error(`Failed to sync shipment ${shipment.tracking_number} (Order ${shipment.order_id}): ${err.message}`);
            }
        }

        logger.info(`[SUCCESS] Finished syncing ${activeShipments.length} shipments.`);
    } catch (err) {
        logger.error(`Critical error during delivery sync: ${err.message}`);
    }
};

/**
 * Starts the background sync process.
 * @param {number} intervalMs - Frequency of sync (default 1 hour)
 */
const startDeliverySyncTask = (intervalMs = 60 * 60 * 1000) => {
    logger.info(`Delivery sync background task scheduled every ${intervalMs / 1000 / 60} minutes.`);
    // Run once on startup
    syncShipmentStatuses();
    // Schedule periodic run
    setInterval(syncShipmentStatuses, intervalMs);
};

module.exports = {
    syncShipmentStatuses,
    startDeliverySyncTask
};
