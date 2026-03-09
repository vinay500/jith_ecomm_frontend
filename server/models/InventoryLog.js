const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class InventoryLog extends Model { }

InventoryLog.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    product_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'products',
            key: 'id'
        }
    },
    stock_before: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    stock_after: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    change_amount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'Positive for adding stock, negative for removing'
    },
    reason: {
        type: DataTypes.ENUM('sale', 'restock', 'return', 'adjustment', 'correction'),
        allowNull: false
    },
    reference_id: {
        type: DataTypes.UUID,
        allowNull: true,
        comment: 'Optional ID linking to the Order or Return making the change'
    },
    reference_type: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'e.g. Order, Purchase, Return'
    },
    performed_by: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    notes: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'InventoryLog',
    tableName: 'inventory_logs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
        { fields: ['product_id', 'created_at'], order: [['created_at', 'DESC']] }
    ]
});

module.exports = InventoryLog;
