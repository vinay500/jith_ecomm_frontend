const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class OTP extends Model { }

OTP.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    mobile_number: {
        type: DataTypes.STRING(20),
        allowNull: false,
        references: {
            model: 'users',
            key: 'mobile_number'
        }
    },
    otp_code: {
        type: DataTypes.STRING(255), // Bcrypt hashes are 60 characters
        allowNull: false
    },
    purpose_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'otp_purposes',
            key: 'id'
        }
    },
    attempts: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    max_attempts: {
        type: DataTypes.INTEGER,
        defaultValue: 3
    },
    retry_expires_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    expires_at: {
        type: DataTypes.DATE,
        allowNull: false
    },
    verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    status: {
        type: DataTypes.STRING(20),
        defaultValue: 'pending'
    },
    otp_text: {
        type: DataTypes.STRING(10),
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'OTP',
    tableName: 'otps',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = OTP;
