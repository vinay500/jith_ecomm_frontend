const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class CategoryVariantType extends Model { }

CategoryVariantType.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'categories',
            key: 'id'
        }
    },
    variant_type_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'variant_types',
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'CategoryVariantType',
    tableName: 'category_variant_types',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at',
    indexes: [
        { unique: true, fields: ['category_id', 'variant_type_id'] }
    ]
});

module.exports = CategoryVariantType;
