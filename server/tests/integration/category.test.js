const request = require('supertest');
const app = require('../../server');
const { Category, Product, sequelize } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');
const { deleteS3Object } = require('../../utils/s3');

jest.mock('../../utils/s3', () => ({
    deleteS3Object: jest.fn().mockResolvedValue(true)
}));

beforeEach(async () => {
    await sequelize.query('TRUNCATE categories, products, users RESTART IDENTITY CASCADE');
});

afterAll(async () => {
    await sequelize.close();
});

describe('Category API endpoints', () => {
    let adminToken;
    let customerToken;
    let categoryData;

    beforeEach(async () => {
        const adminRes = await createUserWithToken('admin');
        adminToken = adminRes.authHeader;

        const custRes = await createUserWithToken('customer');
        customerToken = custRes.authHeader;

        categoryData = {
            name: 'Electronics',
            description: 'Electronic items and gadgets',
            image_url: 'http://example.com/electronics.jpg',
            s3_key: 'categories/images/electronics.jpg'
        };
    });

    describe('POST /api/v1/categories', () => {
        it('creates a category when user is admin', async () => {
            const res = await request(app)
                .post('/api/v1/categories')
                .set('Authorization', adminToken)
                .send(categoryData);

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.name).toBe(categoryData.name);
            expect(res.body.data.slug).toBe('electronics');
        });

        it('rejects category creation if user is not admin', async () => {
            const res = await request(app)
                .post('/api/v1/categories')
                .set('Authorization', customerToken)
                .send(categoryData);

            expect(res.status).toBe(403);
        });

        it('rejects without token', async () => {
            const res = await request(app)
                .post('/api/v1/categories')
                .send(categoryData);

            expect(res.status).toBe(401);
        });
    });

    describe('GET /api/v1/categories', () => {
        it('returns all categories publicly', async () => {
            await Category.create({ ...categoryData, slug: 'electronics' });
            await Category.create({ name: 'Books', slug: 'books' });

            const res = await request(app).get('/api/v1/categories');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.length).toBe(2);
            // Check alphabetical order
            expect(res.body.data[0].name).toBe('Books');
            expect(res.body.data[1].name).toBe('Electronics');
        });
    });

    describe('GET /api/v1/categories/:id', () => {
        it('returns a single category by id', async () => {
            const category = await Category.create({ ...categoryData, slug: 'electronics' });

            const res = await request(app).get(`/api/v1/categories/${category.id}`);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.name).toBe(categoryData.name);
        });

        it('returns 404 if category not found', async () => {
            const res = await request(app).get('/api/v1/categories/00000000-0000-0000-0000-000000000000');
            expect(res.status).toBe(404);
        });
    });

    describe('PUT /api/v1/categories/:id', () => {
        it('updates a category by admin', async () => {
            const category = await Category.create({ ...categoryData, slug: 'electronics' });

            const res = await request(app)
                .put(`/api/v1/categories/${category.id}`)
                .set('Authorization', adminToken)
                .send({ name: 'Smart Electronics' });

            expect(res.status).toBe(200);
            expect(res.body.data.name).toBe('Smart Electronics');
            expect(res.body.data.slug).toBe('smart-electronics');
        });

        it('rejects update if not admin', async () => {
            const category = await Category.create({ ...categoryData, slug: 'electronics' });

            const res = await request(app)
                .put(`/api/v1/categories/${category.id}`)
                .set('Authorization', customerToken)
                .send({ name: 'Smart Electronics' });

            expect(res.status).toBe(403);
        });
    });

    describe('DELETE /api/v1/categories/:id', () => {
        it('deletes a category by admin', async () => {
            const category = await Category.create({ ...categoryData, slug: 'electronics' });

            const res = await request(app)
                .delete(`/api/v1/categories/${category.id}`)
                .set('Authorization', adminToken);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);

            const check = await Category.findByPk(category.id);
            expect(check).toBeNull();
        });

        it('prevents deletion if products are associated', async () => {
            const category = await Category.create({ ...categoryData, slug: 'electronics' });

            // Create a dummy product
            await Product.create({
                category_id: category.id,
                name: 'TV',
                slug: 'tv',
                description: 'A TV',
                mrp: 150,
                selling_price: 100,
                stock: 10,
                sku: 'TV-123'
            });

            const res = await request(app)
                .delete(`/api/v1/categories/${category.id}`)
                .set('Authorization', adminToken);

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/Cannot delete category with associated products/);
        });

        it('rejects deletion if not admin', async () => {
            const category = await Category.create({ ...categoryData, slug: 'electronics' });

            const res = await request(app)
                .delete(`/api/v1/categories/${category.id}`)
                .set('Authorization', customerToken);

            expect(res.status).toBe(403);
        });
    });
});
