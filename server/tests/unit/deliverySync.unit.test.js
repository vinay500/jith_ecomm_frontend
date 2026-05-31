const { Shipment, Order, OrderStatus } = require('../../models');
const delhiveryService = require('../../services/delhiveryService');
const { syncShipmentStatuses } = require('../../utils/deliverySync');

jest.mock('../../models');
jest.mock('../../services/delhiveryService');

describe('DeliverySync Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should update shipment status to in_transit when Delhivery says so', async () => {
        const mockShipment = {
            order_id: 1,
            tracking_number: '123',
            shipment_status: 'pending',
            save: jest.fn().mockResolvedValue({})
        };

        Shipment.findAll.mockResolvedValue([mockShipment]);
        delhiveryService.trackShipment.mockResolvedValue({
            found: true,
            status: 'In Transit'
        });

        await syncShipmentStatuses();

        expect(mockShipment.shipment_status).toBe('in_transit');
        expect(mockShipment.save).toHaveBeenCalled();
    });

    it('should update shipment and order status to delivered when Delhivery says so', async () => {
        const mockShipment = {
            order_id: 1,
            tracking_number: '123',
            shipment_status: 'in_transit',
            save: jest.fn().mockResolvedValue({})
        };

        const mockDeliveredStatus = { id: 4, status_name: 'delivered' };

        Shipment.findAll.mockResolvedValue([mockShipment]);
        delhiveryService.trackShipment.mockResolvedValue({
            found: true,
            status: 'Delivered'
        });
        OrderStatus.findOne.mockResolvedValue(mockDeliveredStatus);
        Order.update.mockResolvedValue([1]);

        await syncShipmentStatuses();

        expect(mockShipment.shipment_status).toBe('delivered');
        expect(mockShipment.delivered_at).toBeDefined();
        expect(mockShipment.save).toHaveBeenCalled();
        expect(Order.update).toHaveBeenCalledWith(
            { status_id: mockDeliveredStatus.id },
            { where: { id: 1 } }
        );
    });

    it('should skip if no active shipments found', async () => {
        Shipment.findAll.mockResolvedValue([]);
        await syncShipmentStatuses();
        expect(delhiveryService.trackShipment).not.toHaveBeenCalled();
    });

    it('should handle errors gracefully during sync', async () => {
        Shipment.findAll.mockRejectedValue(new Error('DB Error'));
        await expect(syncShipmentStatuses()).resolves.not.toThrow();
    });
});
