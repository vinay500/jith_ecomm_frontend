/**
 * Feature 1: Authentication & Session Management
 * Tests: Unified Mobile + OTP Authentication, JWT validation, dual tokens
 */
const request = require('supertest');
const app = require('../../server');
const { User, OTP, Role, UserStatus, sequelize } = require('../../models');
const { createUser, createUserWithToken } = require('../helpers/auth.helper');
const bcrypt = require('bcryptjs');

beforeEach(async () => {
    // Only truncating transactional tables, leaving master tables untouched
    await sequelize.query('TRUNCATE users, otps RESTART IDENTITY CASCADE');
});

afterAll(async () => {
    await sequelize.close();
});

describe('POST /api/v1/auth/otp/request', () => {
    it('returns validation error for invalid mobile format', async () => {
        const res = await request(app).post('/api/v1/auth/otp/request').send({ mobile: '123' });
        expect(res.status).toBe(400);
        expect(res.body.fields).toHaveProperty('mobile');
    });

    it('creates a new customer user and OTP when mobile is new', async () => {
        const res = await request(app)
            .post('/api/v1/auth/otp/request')
            .send({ mobile: '9999999999' });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        const user = await User.findOne({ where: { mobile_number: '9999999999' } });
        expect(user).toBeTruthy();

        const otp = await OTP.findOne({ where: { mobile_number: '9999999999' } });
        expect(otp).toBeTruthy();
    });

    it('creates only an OTP if user already exists', async () => {
        await createUser('customer', { mobile_number: '8888888888' });

        const res = await request(app)
            .post('/api/v1/auth/otp/request')
            .send({ mobile: '8888888888' });

        expect(res.status).toBe(200);

        const users = await User.findAll({ where: { mobile_number: '8888888888' } });
        expect(users.length).toBe(1); // No duplicate user created
    });
});

describe('POST /api/v1/auth/otp/verify', () => {
    it('returns dual tokens on successful verification', async () => {
        // Step 1: Request OTP
        await request(app).post('/api/v1/auth/otp/request').send({ mobile: '7777777777' });

        // Step 2: Since we are in test environment, OTP is hardcoded to 123456
        const res = await request(app)
            .post('/api/v1/auth/otp/verify')
            .send({ mobile: '7777777777', otp: '123456' });

        expect(res.status).toBe(200);
        expect(res.body.accessToken).toBeDefined();
        expect(res.headers['set-cookie']).toBeDefined(); // Refresh cookie
    });

    it('returns 400 for wrong OTP', async () => {
        await request(app).post('/api/v1/auth/otp/request').send({ mobile: '6666666666' });

        const res = await request(app)
            .post('/api/v1/auth/otp/verify')
            .send({ mobile: '6666666666', otp: '000000' });

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/Invalid/);
    });
});

describe('GET /api/v1/auth/me', () => {
    it('returns user profile for authenticated user', async () => {
        const { authHeader } = await createUserWithToken('customer');
        const res = await request(app).get('/api/v1/auth/me').set('Authorization', authHeader);

        expect(res.status).toBe(200);
        expect(res.body.data).toHaveProperty('id');
        expect(res.body.data).toHaveProperty('mobile_number');
    });

    it('returns 401 for an invalid/tampered token', async () => {
        const res = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer invalid.token.here');
        expect(res.status).toBe(401);
    });
});

describe('RBAC - Admin authMiddleware Tests', () => {
    it('returns 403 when a customer tries a protected route', async () => {
        const { authHeader } = await createUserWithToken('customer');
        // Check order routes that require admin
        const res = await request(app).get('/api/v1/orders').set('Authorization', authHeader);
        expect(res.status).toBe(403);
    });

    it('returns 200 when an admin accesses admin routes', async () => {
        const { authHeader } = await createUserWithToken('admin');
        const res = await request(app).get('/api/v1/orders').set('Authorization', authHeader);
        expect(res.status).toBe(200);
    });
});
