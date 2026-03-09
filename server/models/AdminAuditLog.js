const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class AdminAuditLog extends Model { }

AdminAuditLog.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    admin_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    action: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'e.g., DELETE_PRODUCT, APPROVE_RETURN, DEACTIVATE_USER'
    },
    target_id: {
        type: DataTypes.UUID,
        allowNull: false,
        comment: 'UUID of the modified Order, Product, User, etc.'
    },
    changes: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: '{ before: {}, after: {} }'
    }
}, {
    sequelize,
    modelName: 'AdminAuditLog',
    tableName: 'admin_audit_log',
    timestamps: true,
    createdAt: 'performed_at', // Map createdAt to performed_at per TRD
    updatedAt: false // Audit logs do not get updated
});

module.exports = AdminAuditLog;
