const request = require('supertest');
const app = require('../../server');
const { sequelize } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');

// Mock S3 utility functions to prevent actual AWS calls
jest.mock('../../utils/s3', () => ({
    generatePresignedUploadUrl: jest.fn().mockResolvedValue({
        url: 'https://mock-s3-bucket.s3.amazonaws.com/',
        fields: {
            bucket: 'mock-s3-bucket',
            'X-Amz-Signature': 'mock-signature',
            key: 'mock-key/file.jpg'
        }
    }),
    deleteS3Object: jest.fn().mockResolvedValue(true)
}));

beforeEach(async () => {
    await sequelize.query('TRUNCATE users RESTART IDENTITY CASCADE');
});

afterAll(async () => {
    await sequelize.close();
});

describe('Upload API endpoints', () => {
    let adminToken;
    let customerToken;

    beforeEach(async () => {
        const adminRes = await createUserWithToken('admin');
        adminToken = adminRes.authHeader;

        const custRes = await createUserWithToken('customer');
        customerToken = custRes.authHeader;
    });

    describe('POST /api/v1/upload/presigned-url', () => {
        it('returns presigned URL for products (admin)', async () => {
            const res = await request(app)
                .post('/api/v1/upload/presigned-url')
                .set('Authorization', adminToken)
                .send({
                    uploadType: 'product',
                    fileType: 'image/jpeg',
                    referenceId: '123'
                });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.url).toBe('https://mock-s3-bucket.s3.amazonaws.com/');
            expect(res.body.data.fields).toBeDefined();
        });

        it('allows product upload request for customer (since route is only protected, not authorized)', async () => {
            const res = await request(app)
                .post('/api/v1/upload/presigned-url')
                .set('Authorization', customerToken)
                .send({
                    uploadType: 'product',
                    fileType: 'image/jpeg',
                    referenceId: '123'
                });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        it('returns presigned URL for invoice (admin)', async () => {
            const res = await request(app)
                .post('/api/v1/upload/presigned-url')
                .set('Authorization', adminToken)
                .send({
                    uploadType: 'invoice',
                    fileType: 'application/pdf',
                    referenceId: '456'
                });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        it('rejects invalid file types for product', async () => {
            const res = await request(app)
                .post('/api/v1/upload/presigned-url')
                .set('Authorization', adminToken)
                .send({
                    uploadType: 'product',
                    fileType: 'application/pdf', // Invalid for product
                    referenceId: '123'
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/Invalid product image type/);
        });

        it('rejects without required fields', async () => {
            const res = await request(app)
                .post('/api/v1/upload/presigned-url')
                .set('Authorization', adminToken)
                .send({
                    uploadType: 'product'
                    // Missing fileType and referenceId
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/Invalid input/);
        });

        it('returns presigned URL for return request (customer)', async () => {
            const res = await request(app)
                .post('/api/v1/upload/presigned-url')
                .set('Authorization', customerToken)
                .send({
                    uploadType: 'return',
                    fileType: 'image/jpeg',
                    referenceId: '999'
                });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });
    });
});
