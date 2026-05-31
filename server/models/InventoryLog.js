const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class InventoryLog extends Model { }

InventoryLog.init({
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
    change_type_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'inventory_change_types',
            key: 'id'
        }
    },
    quantity_change: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    reference_type: {
        type: DataTypes.STRING(50),
        allowNull: true // e.g., 'order'
    },
    reference_id: {
        type: DataTypes.INTEGER,
        allowNull: true // The ID corresponding to the reference_type
    },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'orders',
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'InventoryLog',
    tableName: 'inventory_logs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = InventoryLog;
