/**
 * Feature 8: Admin Dashboard & Analytics
 * Tests: Admin-only access, stats endpoint, CSV report streaming headers
 */
const request = require('supertest');
const app = require('../../server');
const { sequelize } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');

let admin, customer;

beforeAll(async () => {
    await sequelize.query('TRUNCATE users RESTART IDENTITY CASCADE');
    admin = await createUserWithToken('admin');
    customer = await createUserWithToken('customer');
});

afterAll(async () => {
    await sequelize.close();
});

describe('GET /api/v1/dashboard/stats', () => {
    it('returns 200 with summary stats for Admin', async () => {
        const res = await request(app)
            .get('/api/v1/dashboard/stats')
            .set('Authorization', admin.authHeader);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('orders');
        expect(res.body.data).toHaveProperty('revenue');
    });

    it('returns 403 for a customer', async () => {
        const res = await request(app)
            .get('/api/v1/dashboard/stats')
            .set('Authorization', customer.authHeader);
        expect(res.status).toBe(403);
    });

    it('returns 401 with no token', async () => {
        const res = await request(app).get('/api/v1/dashboard/stats');
        expect(res.status).toBe(401);
    });
});

describe('GET /api/v1/dashboard/reports/orders — CSV Streaming', () => {
    it('returns Content-Type text/csv', async () => {
        const res = await request(app)
            .get('/api/v1/dashboard/reports/orders')
            .set('Authorization', admin.authHeader);

        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/text\/csv/);
    });

    it('sets correct Content-Disposition attachment header', async () => {
        const res = await request(app)
            .get('/api/v1/dashboard/reports/orders')
            .set('Authorization', admin.authHeader);

        expect(res.headers['content-disposition']).toMatch(/attachment; filename/);
    });

    it('blocks customer from downloading reports', async () => {
        const res = await request(app)
            .get('/api/v1/dashboard/reports/orders')
            .set('Authorization', customer.authHeader);
        expect(res.status).toBe(403);
    });
});

describe('GET /api/v1/dashboard/low-stock', () => {
    it('returns products with low stock', async () => {
        const res = await request(app)
            .get('/api/v1/dashboard/low-stock')
            .set('Authorization', admin.authHeader);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.data)).toBe(true);
    });
});
