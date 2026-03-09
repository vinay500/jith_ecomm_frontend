const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class OrderStatusHistory extends Model { }

OrderStatusHistory.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    order_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'orders',
            key: 'id'
        }
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false
    },
    changed_by: {
        type: DataTypes.UUID,
        allowNull: false,
        comment: 'User ID of whoever triggered the change (admin, system, customer)'
    },
    note: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'OrderStatusHistory',
    tableName: 'order_status_history',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false, // Append only, no updates
    indexes: [
        { fields: ['order_id'], order: [['created_at', 'ASC']] }
    ]
});

module.exports = OrderStatusHistory;
