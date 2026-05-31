const request = require('supertest');
const app = require('../../server');
const { Order, Shipment, User, OrderStatus, Role, UserStatus, Address, AddressType, Warehouse, Product, ProductVariant, OrderItem, Category } = require('../../models');
const jwt = require('jsonwebtoken');
const delhiveryService = require('../../services/delhiveryService');

jest.mock('../../services/delhiveryService');

describe('Shipment Integration Tests', () => {
    let adminToken;
    let customerToken;
    let testUser;
    let testOrder;

    const generateToken = (user, roleName) => {
        return jwt.sign(
            { id: user.id, role: roleName, mobile: user.mobile_number },
            process.env.JWT_EXTRACT_SECRET,
            { expiresIn: '1h' }
        );
    };

    beforeAll(async () => {
        const adminRole = await Role.findOne({ where: { role_name: 'admin' } });
        const customerRole = await Role.findOne({ where: { role_name: 'customer' } });
        const activeStatus = await UserStatus.findOne({ where: { status_name: 'active' } });

        // Create Warehouse
        await Warehouse.create({
            id: 1,
            name: 'Main Warehouse',
            location: 'New Delhi Center',
            address_line1: 'Warehouse Street',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110001',
            phone: '9999999999'
        });

        // Create Category for Product
        const category = await Category.create({ name: 'General', slug: 'general' });

        const adminUser = await User.create({
            mobile_number: '7777777777',
            role_id: adminRole.id,
            status_id: activeStatus.id
        });
        adminToken = generateToken(adminUser, 'admin');

        // Create Product and Variant
        const product = await Product.create({
            name: 'Test Product',
            slug: 'test-product',
            category_id: category.id,
            description: 'Test description',
            state_id: 1,
            created_by_id: adminUser.id
        });

        const variant = await ProductVariant.create({
            product_id: product.id,
            sku: 'TEST-SKU-1',
            price: 500,
            weight: 0.5
        });

        testUser = await User.create({
            mobile_number: '6666666666',
            role_id: customerRole.id,
            status_id: activeStatus.id
        });
        customerToken = generateToken(testUser, 'customer');

        const pendingStatus = await OrderStatus.findOne({ where: { status_name: 'pending' } });
        const homeType = await AddressType.findOne({ where: { name: 'home' } });

        const address = await Address.create({
            user_id: testUser.id,
            address_type_id: homeType.id,
            name: 'Test',
            phone: '6666666666',
            address_line1: 'Line 1',
            city: 'Mumbai',
            state: 'MH',
            pincode: '400001',
            country: 'India'
        });

        testOrder = await Order.create({
            order_number: 'SHIP-INTEG-' + Date.now(),
            user_id: testUser.id,
            status_id: pendingStatus.id,
            total_amount: 500,
            address_id: address.id
        });

        // Create OrderItem
        await OrderItem.create({
            order_id: testOrder.id,
            variant_id: variant.id,
            product_name_snapshot: 'Test Product',
            price_snapshot: 500,
            quantity: 1,
            total_price: 500
        });
    });

    describe('GET /api/v1/shipments/pincode/:pincode', () => {
        it('should return serviceability', async () => {
            delhiveryService.checkPincodeServiceability.mockResolvedValue({
                serviceable: true,
                city: 'MUMBAI'
            });

            const res = await request(app).get('/api/v1/shipments/pincode/400001');
            expect(res.status).toBe(200);
            expect(res.body.data.serviceable).toBe(true);
        });
    });

    describe('GET /api/v1/shipments/:orderId/track', () => {
        it('should return tracking info for auth user', async () => {
            await Shipment.create({
                order_id: testOrder.id,
                tracking_number: 'TRK123',
                shipment_status: 'pending',
                courier_partner: 'Delhivery'
            });

            delhiveryService.trackShipment.mockResolvedValue({
                found: true,
                status: 'In Transit'
            });

            const res = await request(app)
                .get(`/api/v1/shipments/${testOrder.id}/track`)
                .set('Authorization', `Bearer ${customerToken}`);

            expect(res.status).toBe(200);
            expect(res.body.data.shipment.status).toBe('in_transit');
        });

        it('should deny access without auth', async () => {
            const res = await request(app).get(`/api/v1/shipments/${testOrder.id}/track`);
            expect(res.status).toBe(401);
        });
    });

    describe('POST /api/v1/shipments/:orderId/ship', () => {
        it('should allow admin to create shipment', async () => {
            // Clear any existing shipment for this order to avoid 'already exists' error
            await Shipment.destroy({ where: { order_id: testOrder.id } });

            delhiveryService.createShipment.mockResolvedValue({
                packages: [{ waybill: 'AWB-OK', status: 'Success' }]
            });

            const res = await request(app)
                .post(`/api/v1/shipments/${testOrder.id}/ship`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({});

            // If it succeeds, it might return 200 or 201 depending on controller
            // Let's assume 200/201
            expect(res.status).toBeLessThan(400);
        });

        it('should deny non-admin users', async () => {
            const res = await request(app)
                .post(`/api/v1/shipments/${testOrder.id}/ship`)
                .set('Authorization', `Bearer ${customerToken}`);
            expect(res.status).toBe(403);
        });
    });
});
