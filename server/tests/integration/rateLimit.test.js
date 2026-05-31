const request = require('supertest');
const app = require('../../server');
const { sequelize } = require('../../models');

describe('Rate Limiting Skip Logic', () => {
    const originalEnv = process.env.USE_RATE_LIMIT;

    afterAll(async () => {
        process.env.USE_RATE_LIMIT = originalEnv;
        await sequelize.close();
    });

    it('skips rate limiting when USE_RATE_LIMIT is false', async () => {
        process.env.USE_RATE_LIMIT = 'false';

        // Make 15 requests (authLimiter has max 10)
        for (let i = 0; i < 15; i++) {
            const res = await request(app).post('/api/v1/auth/otp/request').send({ mobile: '1234567890' });
            // We expect 400 (validation error for dummy number) or 200, NOT 429
            expect(res.status).not.toBe(429);
        }
    });

    it('enforces rate limiting when USE_RATE_LIMIT is true', async () => {
        process.env.USE_RATE_LIMIT = 'true';

        // Need a fresh limit? express-rate-limit keeps state in memory.
        // This test might be tricky if it shares state with the previous one.
        // However, since we just skipped the previous ones, they might not have counted.

        let hitRateLimit = false;
        for (let i = 0; i < 20; i++) {
            const res = await request(app).post('/api/v1/auth/otp/request').send({ mobile: '9999999999' });
            if (res.status === 429) {
                hitRateLimit = true;
                break;
            }
        }
        expect(hitRateLimit).toBe(true);
    });
});
