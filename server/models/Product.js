const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Product extends Model { }

Product.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    category_id: {
        type: DataTypes.UUID,
        allowNull: true, // Will be linked
        references: {
            model: 'categories',
            key: 'id'
        }
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    brand: {
        type: DataTypes.STRING,
        allowNull: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    mrp: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    selling_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            isLessThanOrEqualMrp(value) {
                if (parseFloat(value) > parseFloat(this.mrp)) {
                    throw new Error('Selling price must be less than or equal to MRP');
                }
            }
        }
    },
    // The TRD requires Generated As Stored column, Sequelize literal makes this possible:
    // It will be parsed and maintained by the DB itself.
    // discount_percent is now a native PG Generated Column added in sync.js
    // We define it as virtual or read-only if we need Sequelize to see it without trying to write it.
    // However, since we are using sync.js to alter the table, we just remove it here to avoid write conflicts.
    // Or we keep it but with { type: DataTypes.VIRTUAL } if we want Sequelize to handle it as a field.
    // For now, let's keep it defined so it's included in SELECTs, but Sequelize won't try to write it.
    /*
    discount_percent: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
    },
    */
    tags: {
        type: DataTypes.ARRAY(DataTypes.TEXT),
        allowNull: true,
        defaultValue: []
    },
    average_rating: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0
    },
    review_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    total_sold: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    search_vector: {
        type: 'TSVECTOR'
    }
}, {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        { fields: ['category_id', 'is_active'] },
        { fields: ['selling_price'] },
        { fields: ['average_rating'], order: 'DESC' },
        { fields: ['total_sold'], order: 'DESC' },
        { fields: ['is_active'] }
        // The GIN index for search_vector usually needs raw SQL to execute securely, but we'll try:
    ]
});

// Calculate discount_percent is now handled by PostgreSQL natively
Product.beforeValidate((product) => {
    if (product.mrp && product.selling_price) {
        const mrp = parseFloat(product.mrp);
        const sp = parseFloat(product.selling_price);
        if (sp > mrp) {
            throw new Error('Selling price must be less than or equal to MRP');
        }
    }
});

module.exports = Product;
