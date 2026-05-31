const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class VariantType extends Model { }

VariantType.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
    }
}, {
    sequelize,
    modelName: 'VariantType',
    tableName: 'variant_types',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = VariantType;
