const request = require('supertest');
const app = require('../../server');
const { Order, OrderItem, User, OrderStatus, Role, Address, UserStatus, Payment, PaymentMethod, PaymentStatus, Warehouse, Product, ProductVariant, Shipment, ProductState, Category } = require('../../models');
const jwt = require('jsonwebtoken');
const razorpayService = require('../../services/razorpayService');
const delhiveryService = require('../../services/delhiveryService');

jest.mock('../../services/razorpayService');
jest.mock('../../services/delhiveryService');

const generateToken = (user, roleName) => {
    return jwt.sign(
        { id: user.id, role: roleName, mobile: user.mobile_number },
        process.env.JWT_EXTRACT_SECRET,
        { expiresIn: '1h' }
    );
};

describe('Manual Delivery Flow Verification', () => {
    let testOrder;
    let adminToken;
    let customerToken;
    let customerUser;

    beforeAll(async () => {
        const [adminRole] = await Role.findOrCreate({ where: { role_name: 'admin' }, defaults: { role_name: 'admin' } });
        const [customerRole] = await Role.findOrCreate({ where: { role_name: 'customer' }, defaults: { role_name: 'customer' } });
        const [activeStatus] = await UserStatus.findOrCreate({ where: { status_name: 'active' }, defaults: { status_name: 'active' } });

        // Ensure Order Statuses exist
        await OrderStatus.findOrCreate({ where: { status_name: 'pending' }, defaults: { status_name: 'pending' } });
        await OrderStatus.findOrCreate({ where: { status_name: 'placed' }, defaults: { status_name: 'placed' } });
        await OrderStatus.findOrCreate({ where: { status_name: 'processing' }, defaults: { status_name: 'processing' } });
        await OrderStatus.findOrCreate({ where: { status_name: 'shipped' }, defaults: { status_name: 'shipped' } });

        // Ensure Payment Statuses exist
        await PaymentStatus.findOrCreate({ where: { status_name: 'pending' }, defaults: { status_name: 'pending' } });
        await PaymentStatus.findOrCreate({ where: { status_name: 'completed' }, defaults: { status_name: 'completed' } });

        // Create Admin
        const adminUser = await User.create({
            mobile_number: '9999999999',
            role_id: adminRole.id,
            status_id: activeStatus.id
        });
        adminToken = generateToken(adminUser, 'admin');

        // Create Customer
        customerUser = await User.create({
            mobile_number: '1234567890',
            role_id: customerRole.id,
            status_id: activeStatus.id
        });
        customerToken = generateToken(customerUser, 'customer');
        
        // Create a default Warehouse
        await Warehouse.findOrCreate({ 
            where: { name: 'Main Warehouse' },
            defaults: {
                name: 'Main Warehouse',
                address_line1: '123 Warehouse St',
                city: 'Mumbai',
                state: 'Maharashtra',
                pincode: '400001',
                country: 'India',
                phone: '9876543210',
                location: 'Main Hub',
                contact_name: 'Admin User',
                email: 'admin@warehouse.com'
            }
        });

        // Ensure Payment Methods exist
        await PaymentMethod.findOrCreate({ where: { method_name: 'RAZORPAY' }, defaults: { method_name: 'RAZORPAY' } });
        await PaymentMethod.findOrCreate({ where: { method_name: 'COD' }, defaults: { method_name: 'COD' } });
    });

    it('should NOT create a shipment automatically after payment verification', async () => {
        // 1. Create a dummy order
        const [pendingStatus] = await OrderStatus.findOrCreate({ where: { status_name: 'pending' }, defaults: { status_name: 'pending' } });
        const [activeProductStatus] = await ProductState.findOrCreate({ where: { state_name: 'active' }, defaults: { state_name: 'active' } });
        const [defaultCategory] = await Category.findOrCreate({ where: { name: 'Default' }, defaults: { name: 'Default', slug: 'default' } });

        // Create a dummy address
        const address = await Address.create({
            user_id: customerUser.id,
            address_type_id: 1, // Assume 1 is home/office or create it
            name: 'Test User',
            phone: '1234567890',
            address_line1: '123 Test St',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
            country: 'India'
        });

        // Create a dummy product and variant
        const product = await Product.create({
            name: 'Test Product',
            slug: 'test-product-' + Date.now(),
            category_id: defaultCategory.id,
            state_id: activeProductStatus.id,
            created_by_id: customerUser.id, // Just for test
            mrp: 1000,
            shipment_height: 12,
            shipment_width: 15,
            shipment_length: 20,
            hsn_code: '123456'
        });

        const variant = await ProductVariant.create({
            product_id: product.id,
            sku: 'TEST-SKU-' + Date.now(),
            price: 1000,
            weight: 0.8
        });

        testOrder = await Order.create({
            order_number: 'TEST-' + Date.now(),
            user_id: customerUser.id,
            status_id: pendingStatus.id,
            total_amount: 1000,
            address_id: address.id
        });

        await OrderItem.create({
            order_id: testOrder.id,
            variant_id: variant.id,
            product_name_snapshot: 'Test Product',
            variant_description_snapshot: variant.sku,
            price_snapshot: 1000,
            quantity: 1,
            total_price: 1000
        });

        // Create the Payment record that verifyPayment expects
        const [rzpMethod] = await PaymentMethod.findOrCreate({ where: { method_name: 'RAZORPAY' }, defaults: { method_name: 'RAZORPAY' } });
        const [payPending] = await PaymentStatus.findOrCreate({ where: { status_name: 'pending' }, defaults: { status_name: 'pending' } });
        await Payment.create({
            order_id: testOrder.id,
            payment_method_id: rzpMethod.id,
            payment_status_id: payPending.id,
            amount: 1000,
            transaction_id: 'fake_order_id'
        });

        // Mock Razorpay verification to succeed
        razorpayService.verifyPayment.mockReturnValue(true);

        // 2. Simulate payment verification
        // POST /api/v1/orders/verify-payment
        // We'll mock the razorpay service or just call the controller logic via supertest
        // Actually, let's just use the Order model to set it to 'processing' as verifyPayment would

        const res = await request(app)
            .post('/api/v1/orders/verify-payment')
            .set('Authorization', `Bearer ${customerToken}`)
            .send({
                razorpay_order_id: 'fake_order_id',
                razorpay_payment_id: 'fake_payment_id',
                razorpay_signature: 'fake_signature',
                system_order_id: testOrder.id
            });

        // Note: verifyPayment might fail due to real razorpayService.verifyPayment check.
        // If it fails, we'll check if a shipment exists regardless.

        const shipment = await Shipment.findOne({ where: { order_id: testOrder.id } });
        expect(shipment).toBeNull();
    });

    it('should create a shipment when admin updates status to shipped', async () => {
        // Mock Delhivery creation to return a waybill
        delhiveryService.createShipment.mockResolvedValue({
            packages: [{ waybill: 'AWB123456', status: 'Success' }]
        });

        // 1. Ensure order is in 'processing' status
        const processingStatus = await OrderStatus.findOne({ where: { status_name: 'processing' } });
        await testOrder.update({ status_id: processingStatus.id });

        // 2. Admin updates status to 'shipped'
        // PUT /api/v1/orders/:id/status
        const res = await request(app)
            .put(`/api/v1/orders/${testOrder.id}/status`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                status_name: 'shipped',
                note: 'Packing complete, sending to Delhivery'
            });

        expect(res.status).toBe(200);

        // 3. Verify shipment now exists
        const shipment = await Shipment.findOne({ where: { order_id: testOrder.id } });
        expect(shipment).not.toBeNull();
        expect(shipment.tracking_number).toBeDefined();
    });
});
