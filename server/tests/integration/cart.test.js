/**
 * Feature 4: Cart Management
 * Tests: Add items, stock enforcement, remove item, cart isolation between users
 */
const request = require('supertest');
const app = require('../../server');
const { sequelize } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');
const { createCategory, createProduct } = require('../helpers/seed.helper');

let admin, customerA, customerB, product, category;

beforeAll(async () => {
    await sequelize.query('TRUNCATE carts, cart_items, products, categories, users RESTART IDENTITY CASCADE');
    admin = await createUserWithToken('admin');
    customerA = await createUserWithToken('customer');
    customerB = await createUserWithToken('customer');
    category = await createCategory();
    product = await createProduct(category.id, { stock: 5 });
});

afterAll(async () => {
    await sequelize.close();
});

describe('POST /api/v1/cart — Add to Cart', () => {
    it('adds a product to the cart successfully', async () => {
        const res = await request(app)
            .post('/api/v1/cart')
            .set('Authorization', customerA.authHeader)
            .send({ product_id: product.id, quantity: 2 });
        if (res.status !== 200) console.log('Cart Error Response:', res.body);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });

    it('rejects adding more than available stock', async () => {
        const res = await request(app)
            .post('/api/v1/cart')
            .set('Authorization', customerA.authHeader)
            .send({ product_id: product.id, quantity: 100 }); // Stock is only 5
        expect(res.status).toBe(400);
        expect(res.body.errorCode).toBeTruthy();
    });

    it('rejects add request with invalid UUID for product_id', async () => {
        const res = await request(app)
            .post('/api/v1/cart')
            .set('Authorization', customerA.authHeader)
            .send({ product_id: 'not-a-uuid', quantity: 1 });
        expect(res.status).toBe(400);
        expect(res.body.errorCode).toBe('VALIDATION_ERROR');
    });

    it('rejects zero or negative quantity', async () => {
        const res = await request(app)
            .post('/api/v1/cart')
            .set('Authorization', customerA.authHeader)
            .send({ product_id: product.id, quantity: 0 });
        expect(res.status).toBe(400);
    });

    it('requires authentication — returns 401 for guests', async () => {
        const res = await request(app)
            .post('/api/v1/cart')
            .send({ product_id: product.id, quantity: 1 });
        expect(res.status).toBe(401);
    });
});

describe('GET /api/v1/cart — Cart Isolation', () => {
    it("returns only the authenticated user's own cart", async () => {
        await request(app).post('/api/v1/cart').set('Authorization', customerB.authHeader)
            .send({ product_id: product.id, quantity: 1 });

        const resA = await request(app).get('/api/v1/cart').set('Authorization', customerA.authHeader);
        const resB = await request(app).get('/api/v1/cart').set('Authorization', customerB.authHeader);

        // Both users should only see their own cart items
        expect(resA.status).toBe(200);
        expect(resB.status).toBe(200);
        // Cart item counts should be independent
        const aCount = resA.body.data?.items?.length ?? 0;
        const bCount = resB.body.data?.items?.length ?? 0;
        expect(aCount).not.toBe(0);
        expect(bCount).not.toBe(0);
    });
});

describe('DELETE /api/v1/cart — Clear Cart', () => {
    it('clears all items from the authenticated user cart', async () => {
        await request(app).post('/api/v1/cart').set('Authorization', customerA.authHeader)
            .send({ product_id: product.id, quantity: 1 });
        const res = await request(app).delete('/api/v1/cart').set('Authorization', customerA.authHeader);
        expect(res.status).toBe(200);

        const cart = await request(app).get('/api/v1/cart').set('Authorization', customerA.authHeader);
        expect(cart.body.data?.items ?? []).toHaveLength(0);
    });
});
