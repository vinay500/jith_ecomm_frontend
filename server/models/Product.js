const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Product extends Model { }

Product.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    slug: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'categories',
            key: 'id'
        }
    },
    state_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1, // Assume 1=active
        references: {
            model: 'product_states',
            key: 'id'
        }
    },
    created_by_id: {
        type: DataTypes.INTEGER,
        allowNull: false, // Admin user who created it
        references: {
            model: 'users',
            key: 'id'
        }
    },
    brand: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    mrp: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        validate: { min: 0 }
    },
    thumbnail_url: {
        type: DataTypes.STRING(500),
        allowNull: true
    },
    average_rating: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0
    },
    review_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    hsn_code: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    shipment_length: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: true
    },
    shipment_width: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: true
    },
    shipment_height: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: true
    },
    is_fragile: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    is_dangerous_good: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

const slugify = require('slugify');

Product.beforeValidate((product) => {
    if (product.name && !product.slug) {
        product.slug = slugify(product.name, { lower: true, strict: true });
    }
});

module.exports = Product;
