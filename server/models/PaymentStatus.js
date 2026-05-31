const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class PaymentStatus extends Model { }

PaymentStatus.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    status_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    }
}, {
    sequelize,
    modelName: 'PaymentStatus',
    tableName: 'payment_status',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = PaymentStatus;
