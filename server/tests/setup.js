/**
 * Jest Global Setup
 * Runs ONCE before all test suites.
 * Creates a dedicated test database and runs all schema migrations.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const { Sequelize } = require('sequelize');

module.exports = async () => {
    // Override to point at the test database
    const testDbUrl = process.env.DATABASE_URL.replace(
        /\/([^/]+)$/,
        '/nc_techvastra_test'
    );
    process.env.DATABASE_URL = testDbUrl;
    process.env.NODE_ENV = 'test';
    process.env.RAZORPAY_KEY_ID = 'test_key';
    process.env.RAZORPAY_KEY_SECRET = 'test_secret';
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret';

    // Create the test database if it doesn't exist
    const adminUrl = process.env.DATABASE_URL.replace('/nc_techvastra_test', '/postgres');
    const adminSequelize = new Sequelize(adminUrl, { dialect: 'postgres', logging: false });

    try {
        await adminSequelize.query('CREATE DATABASE nc_techvastra_test;');
    } catch (e) {
        // Database already exists
        if (!e.message.includes('already exists')) throw e;
    } finally {
        await adminSequelize.close();
    }

    // Bootstrap the schema into the test database
    const { sequelize, Role, UserStatus, OtpPurpose, OrderStatus, PaymentStatus, PaymentMethod, AddressType, ProductState } = require('../models');

    await sequelize.sync({ force: true });

    // Pre-populate Master Data for tests
    await Role.bulkCreate([
        { role_name: 'customer' },
        { role_name: 'admin' },
        { role_name: 'delivery' }
    ], { ignoreDuplicates: true });

    await UserStatus.bulkCreate([
        { status_name: 'active' },
        { status_name: 'inactive' },
        { status_name: 'suspended' }
    ], { ignoreDuplicates: true });

    await OtpPurpose.bulkCreate([
        { name: 'login' },
        { name: 'verification' }
    ], { ignoreDuplicates: true });

    await OrderStatus.bulkCreate([
        { status_name: 'pending' },
        { status_name: 'processing' },
        { status_name: 'shipped' },
        { status_name: 'delivered' },
        { status_name: 'cancelled' }
    ], { ignoreDuplicates: true });

    await PaymentStatus.bulkCreate([
        { status_name: 'pending' },
        { status_name: 'completed' },
        { status_name: 'failed' }
    ], { ignoreDuplicates: true });

    await PaymentMethod.bulkCreate([
        { method_name: 'COD' },
        { method_name: 'RAZORPAY' }
    ], { ignoreDuplicates: true });

    await AddressType.bulkCreate([
        { name: 'home' },
        { name: 'work' },
        { name: 'other' }
    ], { ignoreDuplicates: true });

    await ProductState.bulkCreate([
        { state_name: 'active', is_purchasable: true, is_visible: true },
        { state_name: 'draft', is_purchasable: false, is_visible: false },
        { state_name: 'archived', is_purchasable: false, is_visible: false }
    ], { ignoreDuplicates: true });

    console.log('\n✅ Test database bootstrapped: nc_techvastra_test\n');
};
