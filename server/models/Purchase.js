const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Purchase extends Model { }

Purchase.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    supplier_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    supplier_invoice_number: {
        type: DataTypes.STRING,
        allowNull: true
    },
    supplier_invoice_url: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'S3 URL to the uploaded supplier invoice'
    },
    total_cost: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
    },
    status: {
        type: DataTypes.ENUM('pending', 'received', 'partially_received', 'cancelled'),
        defaultValue: 'pending',
        allowNull: false
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    created_by: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'Purchase',
    tableName: 'purchases',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Purchase;
