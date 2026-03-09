const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Payment extends Model { }

Payment.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    order_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true, // One successful payment per order
        references: {
            model: 'orders',
            key: 'id'
        }
    },
    razorpay_order_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    razorpay_payment_id: {
        type: DataTypes.STRING,
        allowNull: true // Populated after actual payment
    },
    razorpay_signature: {
        type: DataTypes.STRING,
        allowNull: true
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    currency: {
        type: DataTypes.STRING,
        defaultValue: 'INR'
    },
    status: {
        type: DataTypes.ENUM('created', 'authorized', 'captured', 'refunded', 'failed'),
        defaultValue: 'created'
    }
}, {
    sequelize,
    modelName: 'Payment',
    tableName: 'payments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        { unique: true, fields: ['razorpay_order_id'] },
        { fields: ['order_id', 'status'] }
    ]
});

module.exports = Payment;
