const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Order extends Model { }

Order.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    human_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        comment: 'Human readable order ID like NCT-12345'
    },
    user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    delivery_boy_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { // Assuming users table holds delivery boys too
            model: 'users',
            key: 'id'
        }
    },
    status: {
        type: DataTypes.ENUM(
            'confirmed', 'processing', 'shipped', 'out_for_delivery',
            'delivered', 'delivery_failed', 'cancelled', 'return_requested',
            'returned'
        ),
        defaultValue: 'confirmed',
        allowNull: false
    },
    total_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    payment_method: {
        type: DataTypes.ENUM('RAZORPAY', 'COD'),
        allowNull: false
    },
    // Shipping snapshot (denormalized to prevent address changes affecting historic orders)
    shipping_full_name: { type: DataTypes.STRING, allowNull: false },
    shipping_line1: { type: DataTypes.STRING, allowNull: false },
    shipping_line2: { type: DataTypes.STRING, allowNull: true },
    shipping_city: { type: DataTypes.STRING, allowNull: false },
    shipping_state: { type: DataTypes.STRING, allowNull: false },
    shipping_pincode: { type: DataTypes.STRING, allowNull: false },
    shipping_mobile: { type: DataTypes.STRING, allowNull: false },

    // Ordered items snapshot stored as JSONB to permanently lock price/name/quantity state of the order
    order_items: {
        type: DataTypes.JSONB,
        allowNull: false,
        comment: 'Snapshot of cart items { productId, name, price, quantity, image }'
    },

    delivery_proof_image: {
        type: DataTypes.STRING,
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'Order',
    tableName: 'orders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        { fields: ['user_id', 'created_at'], order: [['created_at', 'DESC']] },
        { fields: ['status'] },
        { fields: ['delivery_boy_id', 'status'] },
        { unique: true, fields: ['human_id'] }
    ]
});

module.exports = Order;
