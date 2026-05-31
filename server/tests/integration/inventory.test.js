/**
 * Feature 7: Inventory & Purchase Management
 * Tests: Purchase received → stock increments, audit log with stock_before/after,
 *        immutable InventoryLog (PostgreSQL rule blocks DELETE silently)
 */
const request = require('supertest');
const app = require('../../server');
const { sequelize, Product, InventoryLog } = require('../../models');
const { createUserWithToken } = require('../helpers/auth.helper');
const { createCategory, createProduct } = require('../helpers/seed.helper');

let admin, customer, category, product;

beforeAll(async () => {
    await sequelize.query('TRUNCATE inventory_logs, purchase_items, purchases, products, categories, users RESTART IDENTITY CASCADE');
    admin = await createUserWithToken('admin');
    customer = await createUserWithToken('customer');
    category = await createCategory();
    product = await createProduct(category.id, { stock: 10, selling_price: 2000, mrp: 3000 });
});

afterAll(async () => {
    await sequelize.close();
});

describe('PUT /api/v1/purchases/:id/receive', () => {
    let purchaseId;

    beforeAll(async () => {
        // Create a fresh purchase for these tests
        const purchaseRes = await request(app)
            .post('/api/v1/purchases')
            .set('Authorization', admin.authHeader)
            .send({
                supplier_name: 'Test Supplier Ltd',
                supplier_invoice_number: 'INV-1000',
                items: [{ product_id: product.id, quantity: 50, unit_cost: 1000 }]
            });

        if (purchaseRes.status !== 201) {
            console.log('STATUS:', purchaseRes.status);
            console.log('Purchase Create Error text:', purchaseRes.text);
            console.log('Purchase Create Error body:', purchaseRes.body);
        }
        expect(purchaseRes.status).toBe(201);
        purchaseId = purchaseRes.body?.data?.id;
    });

    it('increments product stock when a purchase is marked as received', async () => {

        const stockBefore = (await Product.findByPk(product.id)).stock;

        const res = await request(app)
            .put(`/api/v1/purchases/${purchaseId}/receive`)
            .set('Authorization', admin.authHeader);

        expect(res.status).toBe(200);
        expect(res.body.data.status).toBe('received');

        const stockAfter = (await Product.findByPk(product.id)).stock;
        expect(stockAfter).toBe(stockBefore + 50);
    });

    it('creates InventoryLog with correct stock_before, stock_after, reason, and reference_type', async () => {
        const log = await InventoryLog.findOne({
            where: {
                product_id: product.id,
                reason: 'restock',
                reference_type: 'Purchase'
            }
        });
        console.log('Found log for product:', product.id, log ? log.toJSON() : 'NULL');
        expect(log).not.toBeNull();
        expect(log.stock_before).toBeDefined();
        expect(Number(log.stock_after)).toBe(Number(log.stock_before) + 50);
        expect(log.change_amount).toBe(50);
        expect(log.performed_by).toBe(admin.user.id);
    });

    it('prevents non-admin from marking purchases as received', async () => {
        const customer = await createUserWithToken('customer');
        const res = await request(app)
            .put(`/api/v1/purchases/${purchaseId}/receive`)
            .set('Authorization', customer.authHeader);
        expect(res.status).toBe(403);
    });

    it('rejects double-receiving the same purchase (idempotency guard)', async () => {
        // The purchase was already received in the first test
        const res = await request(app)
            .put(`/api/v1/purchases/${purchaseId}/receive`)
            .set('Authorization', admin.authHeader);
        expect(res.status).toBe(400);
        expect(res.body.errorCode).toBe('INVALID_STATE');
    });
});

describe('InventoryLog Immutability (PG Trigger)', () => {
    it('confirms InventoryLog records cannot be deleted (PG BEFORE DELETE trigger)', async () => {
        const log = await InventoryLog.findOne({ where: { product_id: product.id } });
        console.log('Found log inside destroy test:', product.id, log ? log.toJSON() : 'NULL');
        expect(log).not.toBeNull();

        // PG trigger blocks the DELETE by raising an exception
        await expect(log.destroy()).rejects.toThrow('Deletion of immutable audit records is forbidden');

        // The record should still exist
        const stillExists = await InventoryLog.findByPk(log.id);
        expect(stillExists).not.toBeNull();
    });
});
