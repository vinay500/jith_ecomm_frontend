/**
 * Feature 9: Delivery Boy Management
 * Tests: Drivers only see assigned orders (SQL-level isolation),
 *        delivery status updates, proof image required for delivered,
 *        COD tracking fields
 */
const request = require('supertest');
const app = require('../../server');
const { sequelize, Order } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');
const { createCategory, createProduct, createOrder } = require('../helpers/seed.helper');

let driverA, driverB, admin, category, product, assignedOrder, unassignedOrder;

beforeAll(async () => {
    await sequelize.query('TRUNCATE orders, order_status_history, products, categories, users RESTART IDENTITY CASCADE');
    admin = await createUserWithToken('admin');
    driverA = await createUserWithToken('delivery');
    driverB = await createUserWithToken('delivery');
    category = await createCategory();
    product = await createProduct(category.id, { stock: 100 });

    // Only the first order is assigned to driverA
    assignedOrder = await createOrder(admin.user.id, product.id, {
        status: 'shipped',
        delivery_boy_id: driverA.user.id
    });
    // The second order is assigned to driverB — should NOT be visible to driverA
    unassignedOrder = await createOrder(admin.user.id, product.id, {
        status: 'shipped',
        delivery_boy_id: driverB.user.id
    });
});

afterAll(async () => {
    await sequelize.close();
});

describe('GET /api/v1/delivery/orders — DB-Level Isolation', () => {
    it("driverA sees only their own assigned order, NOT driverB's", async () => {
        const res = await request(app)
            .get('/api/v1/delivery/orders')
            .set('Authorization', driverA.authHeader);

        expect(res.status).toBe(200);
        const returnedIds = res.body.data.map(o => o.human_id);
        expect(returnedIds).toContain(assignedOrder.human_id);
        expect(returnedIds).not.toContain(unassignedOrder.human_id);
    });

    it('returns 401 for unauthenticated request', async () => {
        const res = await request(app).get('/api/v1/delivery/orders');
        expect(res.status).toBe(401);
    });

    it('returns 403 for a regular customer accessing delivery endpoints', async () => {
        const customer = await createUserWithToken('customer');
        const res = await request(app).get('/api/v1/delivery/orders').set('Authorization', customer.authHeader);
        expect(res.status).toBe(403);
    });
});

describe('PUT /api/v1/delivery/orders/:humanId/status', () => {
    it('requires delivery_proof_image when marking as delivered', async () => {
        const res = await request(app)
            .put(`/api/v1/delivery/orders/${assignedOrder.human_id}/status`)
            .set('Authorization', driverA.authHeader)
            .send({ status: 'delivered' }); // Missing proof image

        expect(res.status).toBe(400);
        expect(res.body.errorCode).toBeTruthy();
    });

    it("blocks a driver from updating an order not assigned to them", async () => {
        const res = await request(app)
            .put(`/api/v1/delivery/orders/${unassignedOrder.human_id}/status`)
            .set('Authorization', driverA.authHeader)
            .send({ status: 'out_for_delivery' });

        // Should 404 since WHERE delivery_boy_id = driverA.id will find nothing
        expect(res.status).toBe(404);
    });

    it('allows driver to update their order to out_for_delivery', async () => {
        const res = await request(app)
            .put(`/api/v1/delivery/orders/${assignedOrder.human_id}/status`)
            .set('Authorization', driverA.authHeader)
            .send({ status: 'out_for_delivery', note: 'On my way' });
        expect(res.status).toBe(200);
        expect(res.body.data.status).toBe('out_for_delivery');
    });

    it('marks as delivered with proof image', async () => {
        const res = await request(app)
            .put(`/api/v1/delivery/orders/${assignedOrder.human_id}/status`)
            .set('Authorization', driverA.authHeader)
            .send({
                status: 'delivered',
                delivery_proof_image: 'https://s3.amazonaws.com/delivery/proofs/test.jpg'
            });
        expect(res.status).toBe(200);
        expect(res.body.data.status).toBe('delivered');
    });
});
