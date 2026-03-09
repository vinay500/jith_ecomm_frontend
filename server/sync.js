require('dotenv').config();
const { sequelize } = require('./models');

async function syncDB() {
    try {
        console.log('Synchronizing database models...');
        // Alter sync to update tables or create them if they don't exist
        await sequelize.sync({ force: true });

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
        `);

        console.log('Database synced and triggers created successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Database Sync Error:', err);
        process.exit(1);
    }
}

syncDB();
