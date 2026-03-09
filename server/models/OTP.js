const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class OTP extends Model { }

OTP.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    hash: {
        type: DataTypes.STRING,
        allowNull: false
    },
    identifier: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'Email or Mobile number'
    },
    purpose: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'e.g., login, password_reset'
    },
    expires_at: {
        type: DataTypes.DATE,
        allowNull: false
    },
    attempt_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    is_used: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    sequelize,
    modelName: 'OTP',
    tableName: 'otps',
    timestamps: true,
    indexes: [
        { fields: ['expires_at'] }
    ]
});

module.exports = OTP;
