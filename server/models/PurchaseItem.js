const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class PurchaseItem extends Model { }

PurchaseItem.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    purchase_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'purchases',
            key: 'id'
        }
    },
    product_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'products',
            key: 'id'
        }
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1 }
    },
    unit_cost: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment: 'Cost price per unit for this specific batch'
    },
    // The TRD calls for a total cost generated column if possible, but calculating line_total manually 
    // or via Sequelize BEFORE SAVE is more dialect-agnostic in Node
    line_total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, {
    sequelize,
    modelName: 'PurchaseItem',
    tableName: 'purchase_items',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
        beforeValidate: (item) => {
            if (item.quantity && item.unit_cost) {
                item.line_total = parseFloat(item.quantity) * parseFloat(item.unit_cost);
            }
        }
    }
});

module.exports = PurchaseItem;
