const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class ProductSpec extends Model { }

ProductSpec.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    product_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'products',
            key: 'id'
        }
    },
    spec_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    spec_value: {
        type: DataTypes.STRING,
        allowNull: false
    },
    sort_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
}, {
    sequelize,
    modelName: 'ProductSpec',
    tableName: 'product_specs',
    timestamps: false,
    indexes: [
        { fields: ['product_id'] }
    ]
});

module.exports = ProductSpec;
