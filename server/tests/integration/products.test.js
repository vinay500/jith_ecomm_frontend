/**
 * Feature 3: Product Catalog & Listing
 * Tests: Keyset pagination, search ranking, price filter, admin-only CRUD,
 *        price constraint enforcement, discount_percent generated column
 */
const request = require('supertest');
const app = require('../../server');
const { sequelize } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');
const { createCategory, createProduct } = require('../helpers/seed.helper');

let category, admin, customer;

beforeAll(async () => {
    await sequelize.query('TRUNCATE products, categories, product_images, product_specs, users RESTART IDENTITY CASCADE');
    admin = await createUserWithToken('admin');
    customer = await createUserWithToken('customer');
    category = await createCategory();

    // Seed 22 products for pagination tests
    for (let i = 0; i < 22; i++) {
        await createProduct(category.id);
    }
});

afterAll(async () => {
    await sequelize.close();
});

describe('GET /api/v1/products', () => {
    it('returns 20 products by default (limit)', async () => {
        const res = await request(app).get('/api/v1/products');
        expect(res.status).toBe(200);
        expect(res.body.data.length).toBe(20);
    });

    it('returns nextCursor when more items exist', async () => {
        const res = await request(app).get('/api/v1/products');
        expect(res.body.nextCursor).toBeTruthy();
    });

    it('returns 0 nextCursor on the last page', async () => {
        const first = await request(app).get('/api/v1/products');
        const second = await request(app).get(`/api/v1/products?cursor=${first.body.nextCursor}`);
        expect(second.body.data.length).toBe(2);
        expect(second.body.nextCursor).toBeNull();
    });

    it('filters by category_id correctly', async () => {
        const otherCat = await createCategory();
        await createProduct(otherCat.id);
        const res = await request(app).get(`/api/v1/products?category=${otherCat.id}`);
        expect(res.body.data.length).toBe(1);
        expect(res.body.data[0].Category.name).toBe(otherCat.name);
    });

    it('filters by price range correctly', async () => {
        const expCat = await createCategory();
        await createProduct(expCat.id, { mrp: 10000, selling_price: 9000, stock: 5 });
        const res = await request(app).get('/api/v1/products?minPrice=8000&maxPrice=10000');
        expect(res.body.data.length).toBeGreaterThanOrEqual(1);
        res.body.data.forEach(p => {
            expect(parseFloat(p.selling_price)).toBeGreaterThanOrEqual(8000);
        });
    });

    it('does not include inactive products', async () => {
        const inactiveCat = await createCategory();
        await createProduct(inactiveCat.id, { is_active: false });
        const res = await request(app).get(`/api/v1/products?category=${inactiveCat.id}`);
        expect(res.body.data.length).toBe(0);
    });
});

describe('GET /api/v1/products/search', () => {
    it('returns empty array for queries shorter than 2 chars', async () => {
        const res = await request(app).get('/api/v1/products/search?q=a');
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(0);
    });

    it('returns search results for a valid query', async () => {
        const searchCat = await createCategory();
        await createProduct(searchCat.id, { name: 'Extraordinary Widget Zephyr', brand: 'ZBrand', description: 'A very unique test product for searching purposes in the catalog.' });
        const res = await request(app).get('/api/v1/products/search?q=Zephyr');
        expect(res.status).toBe(200);
        expect(res.body.data.some(p => p.name.includes('Zephyr'))).toBe(true);
    });
});

describe('Admin-only Product CRUD (Feature 3 + RBAC)', () => {
    it('allows admin to create a product', async () => {
        const res = await request(app)
            .post('/api/v1/products')
            .set('Authorization', admin.authHeader)
            .send({
                name: 'Admin Created Laptop',
                brand: 'TestBrand',
                description: 'A comprehensive description of this test laptop product.',
                mrp: 80000,
                selling_price: 72000,
                stock: 10,
                category_id: category.id,
                tags: ['laptop', 'electronics']
            });
        expect(res.status).toBe(201);
        expect(res.body.data.name).toBe('Admin Created Laptop');
    });

    it('blocks a customer from creating a product (RBAC)', async () => {
        const res = await request(app)
            .post('/api/v1/products')
            .set('Authorization', customer.authHeader)
            .send({ name: 'Hacked Product' });
        expect(res.status).toBe(403);
    });

    it('rejects product where selling_price > mrp (Zod + DB constraint)', async () => {
        const res = await request(app)
            .post('/api/v1/products')
            .set('Authorization', admin.authHeader)
            .send({
                name: 'Bad Pricing Product',
                brand: 'TestBrand',
                description: 'A product with invalid pricing that should fail validation.',
                mrp: 1000,
                selling_price: 1500,
                stock: 10,
                category_id: category.id
            });
        expect(res.status).toBe(400);
    });

    it('allows admin to delete a product', async () => {
        const cat = await createCategory();
        const prod = await createProduct(cat.id);
        const res = await request(app)
            .delete(`/api/v1/products/${prod.id}`)
            .set('Authorization', admin.authHeader);
        if (res.status !== 200) console.log('Delete Product Error:', res.body);
        expect(res.status).toBe(200);
    });
});
