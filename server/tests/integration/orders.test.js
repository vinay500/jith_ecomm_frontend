/**
 * Feature 6: Order Management
 * Tests: Checkout with stock decrement, state machine, invalid transitions,
 *        cancel + atomic stock return, invoice PDF generation
 */
const request = require('supertest');
const app = require('../../server');
const { sequelize, Product, InventoryLog } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');
const { createCategory, createProduct, createCartWithItem, createOrder } = require('../helpers/seed.helper');

let admin, customer, category, product;

beforeAll(async () => {
    await sequelize.query('TRUNCATE orders, order_status_history, inventory_logs, cart_items, carts, products, categories, users RESTART IDENTITY CASCADE');
    admin = await createUserWithToken('admin');
    customer = await createUserWithToken('customer');
    category = await createCategory();
    product = await createProduct(category.id, { stock: 20, mrp: 3000, selling_price: 2500 });
    await createCartWithItem(customer.user.id, product.id, 2);
});

afterAll(async () => {
    await sequelize.close();
});

describe('POST /api/v1/orders/checkout', () => {
    const shippingAddress = {
        fullName: 'John Doe',
        line1: '123, Main Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        mobile: '9876543210'
    };

    it('successfully creates an order and decrements stock for COD', async () => {
        const stockBefore = (await Product.findByPk(product.id)).stock;
        const res = await request(app)
            .post('/api/v1/orders/checkout')
            .set('Authorization', customer.authHeader)
            .send({ paymentMethod: 'COD', shippingAddress });

        expect(res.status).toBe(201);
        expect(res.body.data.order.status).toBe('confirmed');

        const stockAfter = (await Product.findByPk(product.id)).stock;
        expect(stockAfter).toBe(stockBefore - 2); // Cart had quantity 2
    });

    it('creates an InventoryLog entry with correct stock_before and stock_after', async () => {
        const log = await InventoryLog.findOne({
            where: { product_id: product.id, reason: 'sale' }
        });
        expect(log).not.toBeNull();
        expect(log.stock_before).toBeGreaterThan(log.stock_after);
        expect(log.reference_type).toBe('Order');
    });

    it('rejects checkout with empty/missing shippingAddress', async () => {
        await createCartWithItem(customer.user.id, product.id, 1);
        const res = await request(app)
            .post('/api/v1/orders/checkout')
            .set('Authorization', customer.authHeader)
            .send({ paymentMethod: 'COD' });
        expect(res.status).toBe(400);
    });

    it('rejects checkout with invalid paymentMethod', async () => {
        const res = await request(app)
            .post('/api/v1/orders/checkout')
            .set('Authorization', customer.authHeader)
            .send({ paymentMethod: 'CRYPTO', shippingAddress });
        expect(res.status).toBe(400);
        expect(res.body.errorCode).toBe('VALIDATION_ERROR');
    });
});

describe('Order State Machine', () => {
    let order;

    beforeEach(async () => {
        order = await createOrder(customer.user.id, product.id, { status: 'confirmed' });
    });

    it('allows valid transition: confirmed → processing', async () => {
        const res = await request(app)
            .put(`/api/v1/orders/${order.id}/status`)
            .set('Authorization', admin.authHeader)
            .send({ status: 'processing', note: 'Picked up by warehouse' });
        expect(res.status).toBe(200);
        expect(res.body.data.status).toBe('processing');
    });

    it('rejects invalid transition: confirmed → shipped (skipping processing)', async () => {
        const res = await request(app)
            .put(`/api/v1/orders/${order.id}/status`)
            .set('Authorization', admin.authHeader)
            .send({ status: 'shipped' });
        expect(res.status).toBe(400);
        expect(res.body.errorCode).toBe('INVALID_TRANSITION');
    });

    it('rejects transition from a terminal state (cancelled → processing)', async () => {
        const cancelledOrder = await createOrder(customer.user.id, product.id, { status: 'cancelled' });
        const res = await request(app)
            .put(`/api/v1/orders/${cancelledOrder.id}/status`)
            .set('Authorization', admin.authHeader)
            .send({ status: 'processing' });
        expect(res.status).toBe(400);
    });

    it('blocks customers from updating order status', async () => {
        const res = await request(app)
            .put(`/api/v1/orders/${order.id}/status`)
            .set('Authorization', customer.authHeader)
            .send({ status: 'processing' });
        expect(res.status).toBe(403);
    });
});

describe('PUT /api/v1/orders/:id/cancel — Atomic Stock Return', () => {
    it('returns stock when user cancels a confirmed order', async () => {
        const cancellableProduct = await createProduct(category.id, { stock: 10 });
        await createCartWithItem(customer.user.id, cancellableProduct.id, 3);
        const checkout = await request(app)
            .post('/api/v1/orders/checkout')
            .set('Authorization', customer.authHeader)
            .send({
                paymentMethod: 'COD', shippingAddress: {
                    fullName: 'John Doe',
                    line1: '123, Main Street',
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    pincode: '400001',
                    mobile: '9876543210'
                }
            });
        expect(checkout.status).toBe(201);
        const orderId = checkout.body.data.order.id;

        const stockAfterOrder = (await Product.findByPk(cancellableProduct.id)).stock;
        expect(stockAfterOrder).toBe(7); // 10 - 3

        const cancelRes = await request(app)
            .put(`/api/v1/orders/${orderId}/cancel`)
            .set('Authorization', customer.authHeader);
        expect(cancelRes.status).toBe(200);

        const stockAfterCancel = (await Product.findByPk(cancellableProduct.id)).stock;
        expect(stockAfterCancel).toBe(10); // Stock fully returned
    });

    it('prevents cancellation of a shipped order', async () => {
        const shippedOrder = await createOrder(customer.user.id, product.id, { status: 'shipped' });
        const res = await request(app)
            .put(`/api/v1/orders/${shippedOrder.id}/cancel`)
            .set('Authorization', customer.authHeader);
        expect(res.status).toBe(400);
    });
});
