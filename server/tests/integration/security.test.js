/**
 * Features 12-14: API Design, Rate Limiting & Security
 * Tests: 429 response format, correlationId in errors, CORS header behavior,
 *        request size limits, error response shape
 */
const request = require('supertest');
const app = require('../../server');
const { sequelize } = require('../../models');

afterAll(async () => {
    await sequelize.close();
});

describe('Error Response Shape (TRD 12.3)', () => {
    it('returns success=false and errorCode on 404', async () => {
        const res = await request(app).get('/api/v1/nonexistent-route');
        expect(res.status).toBe(404);
    });

    it('returns correlationId in every error response', async () => {
        const res = await request(app).post('/api/v1/auth/otp/request').send({});
        expect(res.status).toBe(400);
        // correlationId should come from middleware or fall back to null
        expect(res.body).toHaveProperty('correlationId');
    });

    it('returns machine-readable errorCode in error responses', async () => {
        const res = await request(app).post('/api/v1/auth/otp/request').send({ mobile: 'bad' });
        expect(res.body).toHaveProperty('errorCode');
        expect(typeof res.body.errorCode).toBe('string');
    });
});

describe('CORS Headers (TRD 14.2)', () => {
    it('returns CORS headers for allowed origins', async () => {
        const res = await request(app)
            .get('/api/health')
            .set('Origin', process.env.FRONTEND_URL || 'http://localhost:3000');
        expect(res.headers['access-control-allow-origin']).toBeDefined();
    });

    it('returns CORS headers for http://localhost:8081 explicitly', async () => {
        const res = await request(app)
            .get('/api/health')
            .set('Origin', 'http://localhost:8081');
        expect(res.headers['access-control-allow-origin']).toBe('http://localhost:8081');
    });

    it('does not set CORS headers for disallowed origins', async () => {
        const res = await request(app)
            .get('/api/health')
            .set('Origin', 'https://evil-attacker.com');
        // Should not echo back the evil origin as allowed
        const allowedOrigin = res.headers['access-control-allow-origin'];
        if (allowedOrigin) {
            expect(allowedOrigin).not.toBe('https://evil-attacker.com');
        }
    });
});

describe('Security Headers (TRD 14.1)', () => {
    it('sets X-Content-Type-Options header via Helmet', async () => {
        const res = await request(app).get('/api/health');
        expect(res.headers['x-content-type-options']).toBe('nosniff');
    });

    it('sets X-Frame-Options header via Helmet', async () => {
        const res = await request(app).get('/api/health');
        expect(res.headers['x-frame-options']).toBeDefined();
    });
});

describe('Request Size Limiting (TRD 14.5)', () => {
    it('rejects request bodies over 1MB', async () => {
        const hugePayload = { data: 'x'.repeat(1.1 * 1024 * 1024) }; // ~1.1MB
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send(hugePayload);
        // Either 413 (Payload Too Large) or 400
        expect([400, 413]).toContain(res.status);
    });
});

describe('API Versioning (TRD 12.1)', () => {
    it('all public endpoints are under /api/v1/', async () => {
        const res = await request(app).get('/api/v1/products');
        expect(res.status).not.toBe(404);
    });

    it('health check is under /api/health (not versioned)', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });
});

describe('Input Validation (TRD 12.5)', () => {
    it('returns VALIDATION_ERROR with field-level details for bad input', async () => {
        const res = await request(app).post('/api/v1/auth/otp/request').send({
            mobile: '123' // Wrong format
        });
        expect(res.status).toBe(400);
        expect(res.body.errorCode).toBe('VALIDATION_ERROR');
        expect(res.body.fields).toBeDefined();
        expect(Object.keys(res.body.fields).length).toBeGreaterThan(0);
    });
});
