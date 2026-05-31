const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class VariantValue extends Model { }

VariantValue.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    variant_type_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'variant_types',
            key: 'id'
        }
    },
    value: {
        type: DataTypes.STRING(100),
        allowNull: false
    }
}, {
    sequelize,
    modelName: 'VariantValue',
    tableName: 'variant_values',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at',
    indexes: [
        { unique: true, fields: ['variant_type_id', 'value'] }
    ]
});

module.exports = VariantValue;
