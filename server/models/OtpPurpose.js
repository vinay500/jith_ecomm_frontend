const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class OtpPurpose extends Model { }

OtpPurpose.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    }
}, {
    sequelize,
    modelName: 'OtpPurpose',
    tableName: 'otp_purposes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = OtpPurpose;
