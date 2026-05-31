require('dotenv').config();
const {
    sequelize,
    Role, UserStatus, ProductState, OrderStatus,
    PaymentStatus, PaymentMethod, AddressType, InventoryChangeType, OtpPurpose,
    User, Category, Product, ProductVariant, Warehouse, Inventory, Specification,
    VariantType, VariantValue, CategoryVariantType
} = require('./models');

const importData = async () => {
    try {
        console.log('Synchronizing database and dropping existing tables...');
        // We sync force to ensure clean slate for seeding
        await sequelize.sync({ force: true });

        console.log('Seeding Master Data...');

        // 1. Roles
        const roles = await Role.bulkCreate([
            { role_name: 'admin', description: 'Administrator with full access' },
            { role_name: 'customer', description: 'Regular customer' },
            { role_name: 'delivery', description: 'Delivery personnel' }
        ], { returning: true });

        // 2. User Statuses
        const userStatuses = await UserStatus.bulkCreate([
            { status_name: 'active', description: 'Active user' },
            { status_name: 'inactive', description: 'Inactive user' },
            { status_name: 'suspended', description: 'Suspended user' }
        ], { returning: true });

        // 3. Product States
        const productStates = await ProductState.bulkCreate([
            { state_name: 'draft', is_purchasable: false, is_visible: false },
            { state_name: 'active', is_purchasable: true, is_visible: true },
            { state_name: 'archived', is_purchasable: false, is_visible: false }
        ], { returning: true });

        // 4. Order Statuses
        const orderStatuses = await OrderStatus.bulkCreate([
            { status_name: 'pending' },
            { status_name: 'confirmed' },
            { status_name: 'shipped' },
            { status_name: 'delivered' },
            { status_name: 'cancelled' }
        ], { returning: true });

        // 5. Payment Statuses
        const paymentStatuses = await PaymentStatus.bulkCreate([
            { status_name: 'pending' },
            { status_name: 'completed' },
            { status_name: 'failed' },
            { status_name: 'refunded' }
        ], { returning: true });

        // 6. Payment Methods
        const paymentMethods = await PaymentMethod.bulkCreate([
            { method_name: 'COD' },
            { method_name: 'RAZORPAY' }
        ], { returning: true });

        // 7. Address Types
        const addressTypes = await AddressType.bulkCreate([
            { name: 'home' },
            { name: 'work' },
            { name: 'other' }
        ], { returning: true });

        // 8. Inventory Change Types
        const inventoryChangeTypes = await InventoryChangeType.bulkCreate([
            { name: 'PURCHASE_RECEIPT' },
            { name: 'SALE' },
            { name: 'RETURN' },
            { name: 'ADJUSTMENT' }
        ], { returning: true });

        // 9. OTP Purposes
        const otpPurposes = await OtpPurpose.bulkCreate([
            { name: 'login' },
            { name: 'password_reset' },
            { name: 'account_verification' }
        ], { returning: true });

        // 10. Variant Types (Masters for product variations)
        const variantTypesList = await VariantType.bulkCreate([
            { name: 'Color' },
            { name: 'Size' },
        ], { returning: true });

        const colorType = variantTypesList.find(vt => vt.name === 'Color');
        const sizeType = variantTypesList.find(vt => vt.name === 'Size');

        // 11. Variant Values
        await VariantValue.bulkCreate([
            { variant_type_id: colorType.id, value: 'Black' },
            { variant_type_id: colorType.id, value: 'White' },
            { variant_type_id: colorType.id, value: 'Red' },
            { variant_type_id: colorType.id, value: 'Blue' },
            { variant_type_id: colorType.id, value: 'Green' },
            { variant_type_id: sizeType.id, value: 'S' },
            { variant_type_id: sizeType.id, value: 'M' },
            { variant_type_id: sizeType.id, value: 'L' },
            { variant_type_id: sizeType.id, value: 'XL' },
        ]);

        console.log('Master data seeded successfully (including variant types).');

        console.log('Seeding Context Data...');

        // Add a warehouse
        const mainWarehouse = await Warehouse.create({
            code: 'WH01',
            name: 'Main Warehouse',
            location: '123 Logistics Park, Mumbai'
        });

        // Add an admin user
        const adminRole = roles.find(r => r.role_name === 'admin');
        const customerRole = roles.find(r => r.role_name === 'customer');
        const activeStatus = userStatuses.find(s => s.status_name === 'active');

        const adminUser = await User.create({
            mobile_number: '9999999999',
            role_id: adminRole.id,
            status_id: activeStatus.id
        });

        const customerUser = await User.create({
            mobile_number: '8888888888',
            role_id: customerRole.id,
            status_id: activeStatus.id
        });

        // 12. Categories
        const catEarphones = await Category.create({ name: 'Earphones', slug: 'earphones' });
        const catMassagers = await Category.create({ name: 'Massagers', slug: 'massagers' });
        const catAccessories = await Category.create({ name: 'Accessories', slug: 'accessories' });

        // Add Specifications
        const specColor = await Specification.create({ name: 'Color', description: 'Color of the product' });
        const specStorage = await Specification.create({ name: 'Storage', description: 'Storage capacity' });

        // Add Products
        const activeProductState = productStates.find(s => s.state_name === 'active');

        // Product 1 - Earphones
        const p1 = await Product.create({
            category_id: catEarphones.id,
            state_id: activeProductState.id,
            created_by_id: adminUser.id,
            name: 'NC ProBass X1 Wireless Earbuds',
            slug: 'nc-probass-x1-wireless-earbuds',
            description: 'Premium true wireless earbuds with active noise cancellation, 40-hour battery life, and crystal-clear sound. IPX5 water resistant.',
            brand: 'NC',
            mrp: 4999.00,
            thumbnail_url: '',
            average_rating: 4.5,
            review_count: 1245
        });

        // Product 1 Variants
        const p1v1 = await ProductVariant.create({
            product_id: p1.id,
            sku: 'NC-PB-X1-BLK',
            price: 1999.00,
            compare_at_price: 4999.00,
        });

        // Product 2 - Earphones
        const p2 = await Product.create({
            category_id: catEarphones.id,
            state_id: activeProductState.id,
            created_by_id: adminUser.id,
            name: 'NC SoundWave Neckband Pro',
            slug: 'nc-soundwave-neckband-pro',
            description: 'Ultra-lightweight neckband with deep bass, 30-hour battery, and magnetic earbuds for secure fit during workouts.',
            brand: 'NC',
            mrp: 2999.00,
            thumbnail_url: '',
            average_rating: 4.3,
            review_count: 872
        });

        // Product 3 - Massager
        const p3 = await Product.create({
            category_id: catMassagers.id,
            state_id: activeProductState.id,
            created_by_id: adminUser.id,
            name: 'NC DeepTissue Pro Massager',
            slug: 'nc-deep-tissue-pro-massager',
            description: 'Professional grade massage gun with 6 speed levels, 4 interchangeable heads, and long-lasting battery.',
            brand: 'NC',
            mrp: 3499.00,
            thumbnail_url: '',
            average_rating: 4.8,
            review_count: 450
        });

        const p2v1 = await ProductVariant.create({
            product_id: p2.id,
            sku: 'NC-SW-NP-BLU',
            price: 999.00,
            compare_at_price: 2999.00,
        });

        const p2v2 = await ProductVariant.create({
            product_id: p2.id,
            sku: 'NC-SW-NP-RED',
            price: 999.00,
            compare_at_price: 2999.00,
        });

        // Inventory
        await Inventory.create({
            variant_id: p1v1.id,
            warehouse_id: mainWarehouse.id,
            available_quantity: 50,
            reserved_quantity: 0
        });

        await Inventory.create({
            variant_id: p2v1.id,
            warehouse_id: mainWarehouse.id,
            available_quantity: 100,
            reserved_quantity: 0
        });

        await Inventory.create({
            variant_id: p2v2.id,
            warehouse_id: mainWarehouse.id,
            available_quantity: 25,
            reserved_quantity: 0
        });

        // We must manually add the constraints and functions back here since sync {force: true} drops them.
        await sequelize.query(`
            -- Price constraint
            ALTER TABLE product_variants DROP CONSTRAINT IF EXISTS price_check;
            ALTER TABLE product_variants ADD CONSTRAINT price_check CHECK (price <= compare_at_price);

            -- Native Generated Discount Column
            ALTER TABLE product_variants DROP COLUMN IF EXISTS discount_percent;
            ALTER TABLE product_variants ADD COLUMN discount_percent DECIMAL(5, 2) 
            GENERATED ALWAYS AS (ROUND(((compare_at_price - price) / NULLIF(compare_at_price, 0) * 100), 2)) STORED;

            -- Search Vector Logic
            ALTER TABLE products DROP COLUMN IF EXISTS search_vector;
            ALTER TABLE products ADD COLUMN search_vector tsvector 
            GENERATED ALWAYS AS (
                setweight(to_tsvector('english', COALESCE(name, '')), 'A') ||
                setweight(to_tsvector('english', COALESCE(description, '')), 'B')
            ) STORED;

            -- GIN Indexes for performance
            DROP INDEX IF EXISTS products_search_idx;
            CREATE INDEX products_search_idx ON products USING GIN (search_vector);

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

            DROP RULE IF EXISTS no_update_inventory_logs ON inventory_logs;
            CREATE RULE no_update_inventory_logs AS ON UPDATE TO inventory_logs DO INSTEAD NOTHING;
            
            DROP RULE IF EXISTS no_delete_inventory_logs ON inventory_logs;
            CREATE RULE no_delete_inventory_logs AS ON DELETE TO inventory_logs DO INSTEAD NOTHING;

            DROP RULE IF EXISTS no_update_order_status_history ON order_status_history;
            CREATE RULE no_update_order_status_history AS ON UPDATE TO order_status_history DO INSTEAD NOTHING;

            DROP RULE IF EXISTS no_delete_order_status_history ON order_status_history;
            CREATE RULE no_delete_order_status_history AS ON DELETE TO order_status_history DO INSTEAD NOTHING;
        `);

        console.log('Database synced, seeded and triggers recreated successfully!');
        process.exit();
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
}

// Delete data
const deleteData = async () => {
    try {
        await sequelize.sync({ force: true });
        console.log('Data Destroyed... (Tables Dropped & Recreated)');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

if (process.argv[2] === '-i') {
    importData();
} else if (process.argv[2] === '-d') {
    deleteData();
} else {
    // default to import
    importData();
}
