const request = require('supertest');
const app = require('../../server');
const { Purchase, PurchaseItem, Product, Category, InventoryLog, sequelize } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');

beforeEach(async () => {
    await sequelize.query('TRUNCATE purchases, purchase_items, products, categories, inventory_logs, users RESTART IDENTITY CASCADE');
});

afterAll(async () => {
    await sequelize.close();
});

describe('Purchase API endpoints', () => {
    let adminToken;
    let customerToken;
    let product;

    beforeEach(async () => {
        const adminRes = await createUserWithToken('admin');
        adminToken = adminRes.authHeader;

        const custRes = await createUserWithToken('customer');
        customerToken = custRes.authHeader;

        const category = await Category.create({ name: 'Tech', slug: 'tech' });

        product = await Product.create({
            category_id: category.id,
            name: 'Laptop',
            slug: 'laptop',
            description: 'A laptop',
            mrp: 1000,
            selling_price: 500,
            stock: 0,
            sku: 'LAP-123'
        });
    });

    describe('POST /api/v1/purchases', () => {
        it('creates a new purchase successfully', async () => {
            const purchaseData = {
                supplier_name: 'Tech Supplier Inc',
                supplier_invoice_number: 'INV-001',
                items: [
                    {
                        product_id: product.id,
                        quantity: 10,
                        unit_cost: 400
                    }
                ]
            };

            const res = await request(app)
                .post('/api/v1/purchases')
                .set('Authorization', adminToken)
                .send(purchaseData);

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.status).toBe('pending');
            expect(res.body.data.total_cost).toBe(4000);

            const items = await PurchaseItem.findAll({ where: { purchase_id: res.body.data.id } });
            expect(items.length).toBe(1);
            expect(items[0].quantity).toBe(10);
            expect(items[0].unit_cost).toBe('400.00'); // Decimal becomes string in JS sometimes
            expect(items[0].line_total).toBe('4000.00');
        });

        it('rejects creation without items', async () => {
            const res = await request(app)
                .post('/api/v1/purchases')
                .set('Authorization', adminToken)
                .send({
                    supplier_name: 'Tech Supplier Inc'
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/must contain at least one item/);
        });

        it('rejects if not admin', async () => {
            const res = await request(app)
                .post('/api/v1/purchases')
                .set('Authorization', customerToken)
                .send({
                    supplier_name: 'Tech Supplier Inc',
                    items: [{ product_id: product.id, quantity: 1, unit_cost: 1 }]
                });

            expect(res.status).toBe(403);
        });
    });

    describe('PUT /api/v1/purchases/:id/receive', () => {
        let pendingPurchase;

        beforeEach(async () => {
            const res = await request(app)
                .post('/api/v1/purchases')
                .set('Authorization', adminToken)
                .send({
                    supplier_name: 'Tech Supplier Inc',
                    items: [
                        { product_id: product.id, quantity: 5, unit_cost: 400 }
                    ]
                });
            pendingPurchase = res.body.data;
        });

        it('marks purchase as received and updates inventory', async () => {
            const res = await request(app)
                .put(`/api/v1/purchases/${pendingPurchase.id}/receive`)
                .set('Authorization', adminToken);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.status).toBe('received');

            // Verify stock updated
            const updatedProduct = await Product.findByPk(product.id);
            expect(updatedProduct.stock).toBe(5);

            // Verify InventoryLog
            const logs = await InventoryLog.findAll({ where: { product_id: product.id } });
            expect(logs.length).toBe(1);
            expect(logs[0].change_amount).toBe(5);
            expect(logs[0].reason).toBe('restock');
        });

        it('rejects receiving an already received purchase', async () => {
            // First time
            await request(app)
                .put(`/api/v1/purchases/${pendingPurchase.id}/receive`)
                .set('Authorization', adminToken);

            // Second time
            const res = await request(app)
                .put(`/api/v1/purchases/${pendingPurchase.id}/receive`)
                .set('Authorization', adminToken);

            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/already received/);
        });
    });

    describe('GET /api/v1/purchases', () => {
        it('returns all purchases for admin', async () => {
            await request(app)
                .post('/api/v1/purchases')
                .set('Authorization', adminToken)
                .send({
                    supplier_name: 'Tech Supplier Inc',
                    items: [{ product_id: product.id, quantity: 5, unit_cost: 400 }]
                });

            const res = await request(app)
                .get('/api/v1/purchases')
                .set('Authorization', adminToken);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.length).toBe(1);
        });
    });

    describe('GET /api/v1/purchases/:id', () => {
        it('returns a single purchase with items', async () => {
            const createRes = await request(app)
                .post('/api/v1/purchases')
                .set('Authorization', adminToken)
                .send({
                    supplier_name: 'Specific Supplier',
                    items: [{ product_id: product.id, quantity: 2, unit_cost: 100 }]
                });

            const res = await request(app)
                .get(`/api/v1/purchases/${createRes.body.data.id}`)
                .set('Authorization', adminToken);

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.supplier_name).toBe('Specific Supplier');
            expect(res.body.data.items).toBeDefined();
            expect(res.body.data.items.length).toBe(1);
        });
    });
});
