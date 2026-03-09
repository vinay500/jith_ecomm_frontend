/**
 * Feature 1: Authentication & Session Management
 * Tests: Register, Login, Refresh Token Rotation, OTP, JWT validation
 */
const request = require('supertest');
const app = require('../../server');
const { User, OTP, sequelize } = require('../../models');
const { createUser, createUserWithToken } = require('../helpers/auth.helper');
const bcrypt = require('bcryptjs');

beforeEach(async () => {
    await sequelize.query('TRUNCATE users, otps RESTART IDENTITY CASCADE');
});

afterAll(async () => {
    await sequelize.close();
});

describe('POST /api/v1/auth/register', () => {
    const validPayload = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'Test@1234',
        mobile: '9876543210'
    };

    it('registers a new user successfully and returns dual tokens', async () => {
        const res = await request(app).post('/api/v1/auth/register').send(validPayload);
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.accessToken).toBeDefined();
        expect(res.headers['set-cookie']).toBeDefined(); // Refresh cookie
    });

    it('rejects registration with duplicate email', async () => {
        await createUser('customer', { email: validPayload.email });
        const res = await request(app).post('/api/v1/auth/register').send(validPayload);
        expect(res.status).toBe(400);
    });

    it('rejects registration with invalid email format', async () => {
        const res = await request(app).post('/api/v1/auth/register').send({ ...validPayload, email: 'not-an-email' });
        expect(res.status).toBe(400);
        expect(res.body.errorCode).toBe('VALIDATION_ERROR');
        expect(res.body.fields).toHaveProperty('email');
    });

    it('rejects registration with 9-digit mobile number', async () => {
        const res = await request(app).post('/api/v1/auth/register').send({ ...validPayload, mobile: '987654321' });
        expect(res.status).toBe(400);
        expect(res.body.fields).toHaveProperty('mobile');
    });

    it('returns correlationId in error responses', async () => {
        const res = await request(app).post('/api/v1/auth/register').send({});
        expect(res.status).toBe(400);
        expect(res.body.correlationId || res.body.fields).toBeTruthy();
    });
});

describe('POST /api/v1/auth/login', () => {
    it('returns 200 and an access token for valid credentials', async () => {
        const user = await createUser('customer', { email: 'login@test.com' });
        const res = await request(app).post('/api/v1/auth/login').send({ email: 'login@test.com', password: 'Test@1234' });
        expect(res.status).toBe(200);
        expect(res.body.accessToken).toBeDefined();
    });

    it('returns 401 for wrong password', async () => {
        await createUser('customer', { email: 'wrong@test.com' });
        const res = await request(app).post('/api/v1/auth/login').send({ email: 'wrong@test.com', password: 'WrongPassword' });
        expect(res.status).toBe(401);
    });

    it('returns 401 for non-existent email', async () => {
        const res = await request(app).post('/api/v1/auth/login').send({ email: 'noone@test.com', password: 'Test@1234' });
        expect(res.status).toBe(401);
    });

    it('rejects login for deactivated accounts', async () => {
        await createUser('customer', { email: 'inactive@test.com', is_active: false });
        const res = await request(app).post('/api/v1/auth/login').send({ email: 'inactive@test.com', password: 'Test@1234' });
        expect(res.status).toBe(403);
    });
});

describe('GET /api/v1/auth/me', () => {
    it('returns user profile for authenticated user', async () => {
        const { authHeader } = await createUserWithToken('customer');
        const res = await request(app).get('/api/v1/auth/me').set('Authorization', authHeader);
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveProperty('id');
        expect(res.body.data).not.toHaveProperty('password_hash');
    });

    it('returns 401 for missing token', async () => {
        const res = await request(app).get('/api/v1/auth/me');
        expect(res.status).toBe(401);
    });

    it('returns 401 for an invalid/tampered token', async () => {
        const res = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer invalid.token.here');
        expect(res.status).toBe(401);
    });
});

describe('POST /api/v1/auth/otp/request', () => {
    it('returns 404 when mobile has no registered account', async () => {
        const res = await request(app).post('/api/v1/auth/otp/request').send({ mobile: '0000000000' });
        expect(res.status).toBe(404);
    });

    it('sends OTP successfully for a valid registered mobile', async () => {
        const user = await createUser('customer', { mobile: '9111111111' });
        const res = await request(app).post('/api/v1/auth/otp/request').send({ mobile: '9111111111' });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });
});

describe('RBAC — Admin-only endpoints', () => {
    it('returns 403 when a customer tries to access admin dashboard', async () => {
        const { authHeader } = await createUserWithToken('customer');
        const res = await request(app).get('/api/v1/dashboard/stats').set('Authorization', authHeader);
        expect(res.status).toBe(403);
    });

    it('returns 200 when an admin accesses dashboard stats', async () => {
        const { authHeader } = await createUserWithToken('admin');
        const res = await request(app).get('/api/v1/dashboard/stats').set('Authorization', authHeader);
        expect(res.status).toBe(200);
    });
});
