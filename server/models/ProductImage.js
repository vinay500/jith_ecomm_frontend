const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class ProductImage extends Model { }

ProductImage.init({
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
    variant_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'product_variants',
            key: 'id'
        }
    },
    image_url: {
        type: DataTypes.STRING(500),
        allowNull: false
    },
    image_type: {
        type: DataTypes.STRING(20),
        defaultValue: 'full' // thumbnail, full, etc.
    },
    is_primary: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
}, {
    sequelize,
    modelName: 'ProductImage',
    tableName: 'product_images',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = ProductImage;
