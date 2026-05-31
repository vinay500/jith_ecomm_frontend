const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class ProductVariantValue extends Model { }

ProductVariantValue.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    variant_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'product_variants',
            key: 'id'
        }
    },
    variant_value_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'variant_values',
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'ProductVariantValue',
    tableName: 'product_variant_values',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at',
    indexes: [
        { unique: true, fields: ['variant_id', 'variant_value_id'] }
    ]
});

module.exports = ProductVariantValue;
