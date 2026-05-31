const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Inventory extends Model { }

Inventory.init({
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
    warehouse_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'warehouses',
            key: 'id'
        }
    },
    available_quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: { min: 0 }
    },
    reserved_quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: { min: 0 }
    },
    committed_quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: { min: 0 }
    }
}, {
    sequelize,
    modelName: 'Inventory',
    tableName: 'inventory',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at',
    indexes: [
        { unique: true, fields: ['variant_id', 'warehouse_id'] }
    ]
});

module.exports = Inventory;
