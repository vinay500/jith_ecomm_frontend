require('dotenv').config();
const { sequelize } = require('./models');

async function syncDB() {
    try {
        console.log('Synchronizing database models...');
        // Alter sync to update tables or create them if they don't exist
        await sequelize.sync({ force: true });

        // Add DB-level constraints and generated columns as per TRD
        await sequelize.query(`
            -- Price constraint
            ALTER TABLE products DROP CONSTRAINT IF EXISTS price_check;
            ALTER TABLE products ADD CONSTRAINT price_check CHECK (selling_price <= mrp);

            -- Native Generated Discount Column
            ALTER TABLE products DROP COLUMN IF EXISTS discount_percent;
            ALTER TABLE products ADD COLUMN discount_percent DECIMAL(5, 2) 
            GENERATED ALWAYS AS (ROUND(((mrp - selling_price) / NULLIF(mrp, 0) * 100), 2)) STORED;

            -- Search Vector Logic
            ALTER TABLE products DROP COLUMN IF EXISTS search_vector;
            ALTER TABLE products ADD COLUMN search_vector tsvector 
            GENERATED ALWAYS AS (
                setweight(to_tsvector('english', COALESCE(name, '')), 'A') ||
                setweight(to_tsvector('english', COALESCE(brand, '')), 'B') ||
                setweight(to_tsvector('english', COALESCE(description, '')), 'C')
            ) STORED;

            -- GIN Indexes for performance
            DROP INDEX IF EXISTS products_search_idx;
            CREATE INDEX products_search_idx ON products USING GIN (search_vector);

            DROP INDEX IF EXISTS products_tags_idx;
            CREATE INDEX products_tags_idx ON products USING GIN (tags);
        `);

        // Let's create a raw PostgreSQL trigger for the review recalculation as defined in TRD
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
            CREATE TRIGGER review_rating_trigger_insert
            AFTER INSERT ON reviews
            FOR EACH ROW
            EXECUTE FUNCTION update_product_rating();

            DROP TRIGGER IF EXISTS review_rating_trigger_update ON reviews;
            CREATE TRIGGER review_rating_trigger_update
            AFTER UPDATE OF rating ON reviews
            FOR EACH ROW
            EXECUTE FUNCTION update_product_rating();
            
            DROP TRIGGER IF EXISTS review_rating_trigger_delete ON reviews;
            CREATE TRIGGER review_rating_trigger_delete
            AFTER DELETE ON reviews
            FOR EACH ROW
            EXECUTE FUNCTION update_product_rating();

            -- Immutability Rules for logs and history
            -- Block UPDATE and DELETE on inventory_logs
            DROP RULE IF EXISTS no_update_inventory_logs ON inventory_logs;
            CREATE RULE no_update_inventory_logs AS ON UPDATE TO inventory_logs DO INSTEAD NOTHING;
            
            DROP RULE IF EXISTS no_delete_inventory_logs ON inventory_logs;
            CREATE RULE no_delete_inventory_logs AS ON DELETE TO inventory_logs DO INSTEAD NOTHING;

            -- Block UPDATE and DELETE on order_status_history
            DROP RULE IF EXISTS no_update_order_status_history ON order_status_history;
            CREATE RULE no_update_order_status_history AS ON UPDATE TO order_status_history DO INSTEAD NOTHING;

            DROP RULE IF EXISTS no_delete_order_status_history ON order_status_history;
            CREATE RULE no_delete_order_status_history AS ON DELETE TO order_status_history DO INSTEAD NOTHING;
        `);

        console.log('Database synced and triggers created successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Database Sync Error:', err);
        process.exit(1);
    }
}

syncDB();
