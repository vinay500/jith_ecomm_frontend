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

    // Create the test database if it doesn't exist
    const adminUrl = process.env.DATABASE_URL.replace('/nc_techvastra_test', '/postgres');
    const adminSequelize = new Sequelize(adminUrl, { dialect: 'postgres', logging: false });

    try {
        await adminSequelize.query('CREATE DATABASE nc_techvastra_test;');
    } catch (e) {
        // Database already exists — safe to ignore
        if (!e.message.includes('already exists')) throw e;
    } finally {
        await adminSequelize.close();
    }

    // Bootstrap the schema into the test database
    // Dynamically require the sync script logic
    const { sequelize } = require('../models');

    await sequelize.sync({ force: true });

    // Apply all raw SQL migrations (constraints, generated columns, triggers, rules)
    await sequelize.query(`
        ALTER TABLE products DROP CONSTRAINT IF EXISTS price_check;
        ALTER TABLE products ADD CONSTRAINT price_check CHECK (selling_price <= mrp);

        ALTER TABLE products DROP COLUMN IF EXISTS discount_percent;
        ALTER TABLE products ADD COLUMN discount_percent DECIMAL(5, 2)
        GENERATED ALWAYS AS (ROUND(((mrp - selling_price) / NULLIF(mrp, 0) * 100), 2)) STORED;

        ALTER TABLE products DROP COLUMN IF EXISTS search_vector;
        ALTER TABLE products ADD COLUMN search_vector tsvector
        GENERATED ALWAYS AS (
            setweight(to_tsvector('english', COALESCE(name, '')), 'A') ||
            setweight(to_tsvector('english', COALESCE(brand, '')), 'B') ||
            setweight(to_tsvector('english', COALESCE(description, '')), 'C')
        ) STORED;

        DROP INDEX IF EXISTS products_search_idx;
        CREATE INDEX products_search_idx ON products USING GIN (search_vector);

        DROP INDEX IF EXISTS products_tags_idx;
        CREATE INDEX products_tags_idx ON products USING GIN (tags);
    `);

    await sequelize.query(`
        CREATE OR REPLACE FUNCTION update_product_rating()
        RETURNS TRIGGER AS $$
        BEGIN
            UPDATE products
            SET
                average_rating = (SELECT COALESCE(ROUND(AVG(rating), 2), 0) FROM reviews WHERE product_id = NEW.product_id),
                review_count = (SELECT COUNT(id) FROM reviews WHERE product_id = NEW.product_id)
            WHERE id = NEW.product_id;
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;

        DROP TRIGGER IF EXISTS review_rating_trigger_insert ON reviews;
        CREATE TRIGGER review_rating_trigger_insert AFTER INSERT ON reviews FOR EACH ROW EXECUTE FUNCTION update_product_rating();

        DROP TRIGGER IF EXISTS review_rating_trigger_update ON reviews;
        CREATE TRIGGER review_rating_trigger_update AFTER UPDATE OF rating ON reviews FOR EACH ROW EXECUTE FUNCTION update_product_rating();

        DROP TRIGGER IF EXISTS review_rating_trigger_delete ON reviews;
        CREATE TRIGGER review_rating_trigger_delete AFTER DELETE ON reviews FOR EACH ROW EXECUTE FUNCTION update_product_rating();
    `);

    console.log('\n✅ Test database bootstrapped: nc_techvastra_test\n');
};
