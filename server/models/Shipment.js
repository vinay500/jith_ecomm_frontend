const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Shipment extends Model { }

Shipment.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: 'orders',
            key: 'id'
        }
    },
    courier_partner: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    courier_service: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    tracking_number: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    shipment_status: {
        type: DataTypes.STRING(50),
        defaultValue: 'pending'
    },
    shipped_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    delivered_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    weight_kg: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
    },
    waybill: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    shipping_mode: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    payment_mode: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    estimated_weight_gm: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    actual_weight_gm: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    pickup_location_name: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    delhivery_response: {
        type: DataTypes.JSONB,
        allowNull: true
    },
    label_url: {
        type: DataTypes.STRING(500),
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'Shipment',
    tableName: 'shipments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = Shipment;
