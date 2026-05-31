const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Specification extends Model { }

Specification.init({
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
    modelName: 'Specification',
    tableName: 'specifications',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = Specification;
