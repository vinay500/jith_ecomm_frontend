const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class CouponUsage extends Model { }

CouponUsage.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    coupon_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'coupons',
            key: 'id'
        }
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'orders',
            key: 'id'
        }
    },
    used_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    sequelize,
    modelName: 'CouponUsage',
    tableName: 'coupon_usage',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at',
    indexes: [
        { unique: true, fields: ['coupon_id', 'order_id'] }
    ]
});

module.exports = CouponUsage;
