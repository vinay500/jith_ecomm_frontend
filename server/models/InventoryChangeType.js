const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class InventoryChangeType extends Model { }

InventoryChangeType.init({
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
    modelName: 'InventoryChangeType',
    tableName: 'inventory_change_types',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = InventoryChangeType;
