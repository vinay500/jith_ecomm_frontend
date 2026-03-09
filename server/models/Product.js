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
    discount_percent: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
        // Note: For TRUE Generated columns, we'll apply raw SQL in a migration or sync payload. 
        // Sequelize syntax for generated fields can be varying; PostgreSQL raw ALTER is often best.
        // We will create it via query post-sync if needed, but defining it here is required for Sequelize reads.
    },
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

// Calculate discount_percent automatically
Product.beforeValidate((product) => {
    if (product.mrp && product.selling_price) {
        const mrp = parseFloat(product.mrp);
        const sp = parseFloat(product.selling_price);
        if (mrp > 0 && sp <= mrp) {
            product.discount_percent = ((mrp - sp) / mrp) * 100;
        } else if (sp > mrp) {
            throw new Error('Selling price must be less than or equal to MRP');
        }
    }
});

module.exports = Product;
