const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class AdminAuditLog extends Model { }

AdminAuditLog.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    admin_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    action: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    entity_type: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    entity_id: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    old_data: {
        type: DataTypes.JSONB,
        allowNull: true
    },
    new_data: {
        type: DataTypes.JSONB,
        allowNull: true
    },
    ip_address: {
        type: DataTypes.INET,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'AdminAuditLog',
    tableName: 'admin_audit_logs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'modified_at'
});

module.exports = AdminAuditLog;
