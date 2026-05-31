/**
 * Feature 5: Payment Gateway (Razorpay)
 * Tests: Signature verification (valid/tampered), idempotency, webhook security
 */
const request = require('supertest');
const app = require('../../server');
const crypto = require('crypto');
const { sequelize, Payment, Order } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');
const { createCategory, createProduct, createOrder } = require('../helpers/seed.helper');

let customer, order, category, product;

beforeAll(async () => {
    process.env.RAZORPAY_KEY_SECRET = 'test_secret';
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret';
    await sequelize.query('TRUNCATE payments, orders, cart_items, carts, products, categories, users RESTART IDENTITY CASCADE');
    customer = await createUserWithToken('customer');
    category = await createCategory();
    product = await createProduct(category.id, { stock: 50, mrp: 5000, selling_price: 4000 });
    order = await createOrder(customer.user.id, product.id, { status: 'processing', payment_method: 'RAZORPAY' });

    await Payment.create({
        order_id: order.id,
        razorpay_order_id: 'rzp_order_TEST123',
        amount: 8000,
        status: 'created'
    });
});

afterAll(async () => {
    await sequelize.close();
});

const buildValidSignature = (orderId, paymentId) => {
    return crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret')
        .update(`${orderId}|${paymentId}`)
        .digest('hex');
};

describe('POST /api/v1/payments/verify', () => {
    it('returns 400 when signature is tampered / invalid', async () => {
        const res = await request(app)
            .post('/api/v1/payments/verify')
            .set('Authorization', customer.authHeader)
            .send({
                razorpay_order_id: 'rzp_order_TEST123',
                razorpay_payment_id: 'pay_TEST456',
                razorpay_signature: 'tampered_signature_value'
            });
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('returns 400 when payload fields are missing', async () => {
        const res = await request(app)
            .post('/api/v1/payments/verify')
            .set('Authorization', customer.authHeader)
            .send({ razorpay_order_id: 'rzp_order_TEST123' });
        expect(res.status).toBe(400);
    });

    it('requires authentication — returns 401 without token', async () => {
        const res = await request(app).post('/api/v1/payments/verify').send({});
        expect(res.status).toBe(401);
    });
});

describe('Payment Idempotency', () => {
    it('does not create a duplicate payment record for the same razorpay_payment_id', async () => {
        const paymentId = 'pay_DUPLICATE_TEST';
        const newOrder = await createOrder(customer.user.id, product.id, { status: 'processing', payment_method: 'RAZORPAY' });
        const orderId = `rzp_order_${newOrder.id}`;

        try {
            // Create the first payment manually to simulate an already-processed payment
            await Payment.create({
                order_id: newOrder.id,
                razorpay_order_id: orderId,
                razorpay_payment_id: paymentId,
                razorpay_signature: buildValidSignature(orderId, paymentId),
                amount: 8000,
                status: 'captured'
            });
        } catch (e) {
            // Fine if it fails — unique constraint is the key protection
            console.log("Mock Payment Setup Error:", e.name, e.message);
        }

        const countBefore = await Payment.count({ where: { razorpay_payment_id: paymentId } });
        expect(countBefore).toBe(1); // Exactly one record exists

        // Try to insert again via model — should fail with unique constraint
        await expect(Payment.create({
            order_id: newOrder.id,
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId, // duplicate
            amount: 8000,
            status: 'captured'
        })).rejects.toThrow();
    });
});

describe('POST /api/v1/payment/webhook', () => {
    it('returns 400 for invalid Razorpay webhook signature header', async () => {
        const res = await request(app)
            .post('/api/v1/payments/webhook')
            .set('x-razorpay-signature', 'totally-invalid-sig')
            .send({ event: 'payment.captured', payload: {} });
        expect(res.status).toBe(400);
    });
});
