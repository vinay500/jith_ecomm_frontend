const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class ProductSpecification extends Model { }

ProductSpecification.init({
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
    spec_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'specifications',
            key: 'id'
        }
    },
    value: {
        type: DataTypes.TEXT,
        allowNull: false
    }
}, {
    sequelize,
    modelName: 'ProductSpecification',
    tableName: 'product_specifications',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at',
    indexes: [
        { unique: true, fields: ['product_id', 'spec_id'] }
    ]
});

module.exports = ProductSpecification;
