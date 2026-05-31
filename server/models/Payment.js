const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Payment extends Model { }

Payment.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: 'orders',
            key: 'id'
        }
    },
    payment_method_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'payment_methods',
            key: 'id'
        }
    },
    transaction_id: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: { min: 0 }
    },
    payment_status_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'payment_status',
            key: 'id'
        }
    },
    paid_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    gateway_response: {
        type: DataTypes.JSONB,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'Payment',
    tableName: 'payments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = Payment;
