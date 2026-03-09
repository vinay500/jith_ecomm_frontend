const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

class Review extends Model { }

Review.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'users',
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
    rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1, max: 5 }
    },
    comment: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    is_verified_purchase: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    sequelize,
    modelName: 'Review',
    tableName: 'reviews',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        { unique: true, fields: ['user_id', 'product_id'] }, // One review per user per product
        { fields: ['product_id', 'rating'] }
    ]
});

// Defining the hook for manual recalculation if triggers aren't preferred natively, 
// though the TRD requests a PostgreSQL trigger. We will create the trigger natively in the DB sync script, 
// but define an afterSave hook as fallback or for Sequelize integrations.
Review.afterSave(async (review, options) => {
    // Standard Sequelize recalculation as fallback
    const Product = sequelize.models.Product;
    if (!Product) return;

    const stats = await Review.findAll({
        where: { product_id: review.product_id },
        attributes: [
            [sequelize.fn('AVG', sequelize.col('rating')), 'avgRating'],
            [sequelize.fn('COUNT', sequelize.col('id')), 'numReviews']
        ],
        raw: true,
        transaction: options.transaction
    });

    if (stats.length > 0) {
        await Product.update({
            average_rating: parseFloat(stats[0].avgRating).toFixed(1) || 0,
            num_reviews: stats[0].numReviews || 0
        }, {
            where: { id: review.product_id },
            transaction: options.transaction
        });
    }
});

Review.afterDestroy(async (review, options) => {
    // Re-run the exact same average hook on deletion
    const Product = sequelize.models.Product;
    if (!Product) return;

    const stats = await Review.findAll({
        where: { product_id: review.product_id },
        attributes: [
            [sequelize.fn('AVG', sequelize.col('rating')), 'avgRating'],
            [sequelize.fn('COUNT', sequelize.col('id')), 'numReviews']
        ],
        raw: true,
        transaction: options.transaction
    });

    if (stats.length > 0) {
        await Product.update({
            average_rating: parseFloat(stats[0].avgRating).toFixed(1) || 0,
            num_reviews: stats[0].numReviews || 0
        }, {
            where: { id: review.product_id },
            transaction: options.transaction
        });
    } else {
        await Product.update({ average_rating: 0, num_reviews: 0 }, {
            where: { id: review.product_id },
            transaction: options.transaction
        });
    }
});

module.exports = Review;
