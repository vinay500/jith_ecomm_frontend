/**
 * Seed Test Helper
 * Factory functions for creating test data in the DB.
 */
const { faker } = require('@faker-js/faker');
const {
    Category, Product, Cart, CartItem, Order, Payment, Purchase, PurchaseItem
} = require('../../models');
const crypto = require('crypto');

const createCategory = async (overrides = {}) => {
    return Category.create({
        name: faker.commerce.department() + ' ' + faker.string.alphanumeric(4),
        slug: faker.helpers.slugify(faker.commerce.department()).toLowerCase() + '-' + faker.string.alphanumeric(4).toLowerCase(),
        description: faker.lorem.sentence(),
        ...overrides
    });
};

const createProduct = async (categoryId, overrides = {}) => {
    const mrp = parseFloat(faker.commerce.price({ min: 500, max: 5000, dec: 2 }));
    const selling_price = parseFloat((mrp * 0.8).toFixed(2));

    return Product.create({
        name: faker.commerce.productName() + ' ' + faker.string.alphanumeric(4),
        slug: faker.helpers.slugify(faker.commerce.productName()).toLowerCase() + '-' + faker.string.alphanumeric(4).toLowerCase(),
        brand: faker.company.name(),
        description: faker.commerce.productDescription() + ' ' + faker.lorem.paragraph(),
        mrp,
        selling_price,
        stock: 100,
        category_id: categoryId,
        tags: [faker.commerce.department()],
        is_active: true,
        ...overrides
    });
};

const createCartWithItem = async (userId, productId, quantity = 2) => {
    const [cart] = await Cart.findOrCreate({ where: { user_id: userId } });
    const prod = await Product.findByPk(productId);
    // Destroy existing item first to avoid unique constraint on (cart_id, product_id)
    await CartItem.destroy({ where: { cart_id: cart.id, product_id: productId } });
    const item = await CartItem.create({
        cart_id: cart.id,
        product_id: productId,
        quantity,
        price_snapshot: prod.selling_price
    });
    return { cart, item };
};

const createOrder = async (userId, productId, overrides = {}) => {
    const product = await Product.findByPk(productId);
    return Order.create({
        human_id: 'NCT-' + crypto.randomBytes(4).toString('hex').toUpperCase(),
        user_id: userId,
        status: 'confirmed',
        total_amount: product.selling_price * 2,
        payment_method: 'COD',
        shipping_full_name: faker.person.fullName(),
        shipping_line1: faker.location.streetAddress(),
        shipping_city: faker.location.city(),
        shipping_state: faker.location.state(),
        shipping_pincode: faker.string.numeric(6),
        shipping_mobile: faker.string.numeric(10),
        order_items: [{ product_id: productId, name: product.name, selling_price: product.selling_price, mrp: product.mrp, quantity: 2 }],
        ...overrides
    });
};

const createPurchase = async (adminId, productId, overrides = {}) => {
    const purchase = await Purchase.create({
        supplier_name: faker.company.name(),
        total_cost: 5000,
        status: 'pending',
        created_by: adminId,
        ...overrides
    });
    await PurchaseItem.create({
        purchase_id: purchase.id,
        product_id: productId,
        quantity: 50,
        unit_cost: 100,
        line_total: 5000
    });
    return purchase;
};

module.exports = { createCategory, createProduct, createCartWithItem, createOrder, createPurchase };
