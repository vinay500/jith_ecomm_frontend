const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class AddressType extends Model { }

AddressType.init({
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
    modelName: 'AddressType',
    tableName: 'address_types',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = AddressType;
