const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class ProductImage extends Model { }

ProductImage.init({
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
    url: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'Full public S3 URL'
    },
    s3_key: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'S3 Key path used for deletion'
    },
    is_primary: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    sort_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
}, {
    sequelize,
    modelName: 'ProductImage',
    tableName: 'product_images',
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ['product_id'],
            where: {
                is_primary: true
            }
        }
    ]
});

module.exports = ProductImage;
