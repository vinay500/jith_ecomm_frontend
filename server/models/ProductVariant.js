const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class ProductVariant extends Model { }

ProductVariant.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    product_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'products',
            key: 'id'
        }
    },
    sku: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    },
    compare_at_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        validate: {
            min: 0
        }
    },
    weight: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: true // in kg
    },
    barcode: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true
    }
}, {
    sequelize,
    modelName: 'ProductVariant',
    tableName: 'product_variants',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = ProductVariant;
