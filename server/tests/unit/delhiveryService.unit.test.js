const axios = require('axios');
const delhiveryService = require('../../services/delhiveryService');

jest.mock('axios');

describe('DelhiveryService Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createShipment', () => {
        it('should create a shipment and return waybill', async () => {
            const mockResponse = {
                data: {
                    packages: [{ waybill: '123456789', status: 'Success' }]
                }
            };
            axios.post.mockResolvedValue(mockResponse);

            const params = {
                orderNumber: 'ORD-123',
                name: 'John Doe',
                phone: '9876543210',
                pincode: '400001',
                totalAmount: 1000,
                weight: 500
            };

            const result = await delhiveryService.createShipment(params);
            expect(result.packages[0].waybill).toBe('123456789');
            expect(axios.post).toHaveBeenCalled();
        });

        it('should throw error if Delhivery fails', async () => {
            axios.post.mockRejectedValue({
                response: { data: { rmk: 'Invalid Pincode' } }
            });

            await expect(delhiveryService.createShipment({}))
                .rejects.toThrow('Invalid Pincode');
        });
    });

    describe('trackShipment', () => {
        it('should track a shipment', async () => {
            const mockResponse = {
                data: {
                    ShipmentData: [{
                        Shipment: {
                            Status: { Status: 'In Transit' },
                            waybill: '123456789'
                        }
                    }]
                }
            };
            axios.get.mockResolvedValue(mockResponse);

            const result = await delhiveryService.trackShipment('123456789');
            expect(result.status).toBe('In Transit');
            expect(result.found).toBe(true);
        });

        it('should return found:false if shipment not found', async () => {
            axios.get.mockResolvedValue({ data: { ShipmentData: [] } });
            const result = await delhiveryService.trackShipment('123456789');
            expect(result.found).toBe(false);
        });
    });

    describe('cancelShipment', () => {
        it('should cancel a shipment', async () => {
            axios.post.mockResolvedValue({ data: { success: true } });
            const result = await delhiveryService.cancelShipment('123456789');
            expect(result.success).toBe(true);
        });
    });

    describe('checkPincodeServiceability', () => {
        it('should return serviceable true for valid pincode', async () => {
            const mockResponse = {
                data: {
                    delivery_codes: [{
                        postal_code: {
                            remarks: '',
                            city: 'Mumbai',
                            state_code: 'MH'
                        }
                    }]
                }
            };
            axios.get.mockResolvedValue(mockResponse);

            const result = await delhiveryService.checkPincodeServiceability('400001');
            expect(result.serviceable).toBe(true);
            expect(result.city).toBe('Mumbai');
        });

        it('should return serviceable false for non-serviceable pincode', async () => {
            const mockResponse = {
                data: {
                    delivery_codes: [{
                        postal_code: {
                            remarks: 'Embargo'
                        }
                    }]
                }
            };
            axios.get.mockResolvedValue(mockResponse);

            const result = await delhiveryService.checkPincodeServiceability('400001');
            expect(result.serviceable).toBe(false);
        });
    });

    describe('calculateShippingCost', () => {
        it('should calculate shipping cost', async () => {
            axios.get.mockResolvedValue({ data: { total_amount: 150 } });
            const result = await delhiveryService.calculateShippingCost({ origin: '110001', destination: '400001', weight: 1000 });
            expect(result.total_amount).toBe(150);
        });
    });

    describe('getEstimatedTAT', () => {
        it('should return estimated TAT', async () => {
            axios.get.mockResolvedValue({ data: { delivery_date: '2026-03-31' } });
            const result = await delhiveryService.getEstimatedTAT('110001', '400001');
            expect(result.delivery_date).toBe('2026-03-31');
        });
    });

    describe('createWarehouse', () => {
        it('should create a warehouse', async () => {
            axios.post.mockResolvedValue({ data: { success: true } });
            const result = await delhiveryService.createWarehouse({ name: 'Test WH', pincode: '400001' });
            expect(result.success).toBe(true);
        });
    });

    describe('createPickupRequest', () => {
        it('should create a pickup request', async () => {
            axios.post.mockResolvedValue({ data: { pickup_id: 'P123' } });
            const result = await delhiveryService.createPickupRequest({ pickup_location: 'Main' });
            expect(result.pickup_id).toBe('P123');
        });
    });

    describe('downloadDocument', () => {
        it('should download document data', async () => {
            axios.get.mockResolvedValue({ data: 'binary_data' });
            const result = await delhiveryService.downloadDocument('123456789');
            expect(result).toBe('binary_data');
        });
    });
});
