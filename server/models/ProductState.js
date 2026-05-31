const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class ProductState extends Model { }

ProductState.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    state_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    is_purchasable: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    is_visible: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    sequelize,
    modelName: 'ProductState',
    tableName: 'product_states',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = ProductState;
