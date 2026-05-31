const { Op } = require('sequelize');
const asyncHandler = require('../middleware/asyncHandler');
const { Review, Product, ProductVariant, Order, OrderItem, OrderStatus, sequelize } = require('../models');
const AppError = require('../utils/AppError');

// @desc    Get all reviews for a product
// @route   GET /api/v1/products/:productId/reviews
// @access  Public
exports.getProductReviews = asyncHandler(async (req, res, next) => {
    const reviews = await Review.findAll({
        where: { product_id: req.params.productId },
        include: [{ association: 'User', attributes: ['name'] }], // Adjust based on your User model alias if needed
        order: [['created_at', 'DESC']]
    });

    res.status(200).json({ success: true, data: reviews });
});

// @desc    Get all reviews (Admin)
// @route   GET /api/v1/reviews
// @access  Private/Admin
exports.getAllReviews = asyncHandler(async (req, res, next) => {
    const reviews = await Review.findAll({
        include: [
            { association: 'User', attributes: ['name', 'first_name', 'last_name', 'email'] },
            {
                model: Product,
                as: 'product',
                attributes: ['id', 'name', 'slug']
            }
        ],
        order: [['created_at', 'DESC']]
    });

    res.status(200).json({ success: true, data: reviews });
});

// @desc    Add review for a product
// @route   POST /api/v1/products/:productId/reviews
// @access  Private
exports.addReview = asyncHandler(async (req, res, next) => {
    const { rating, comment } = req.body;
    const { productId } = req.params;
    const userId = req.user.id;

    if (!rating) {
        throw new AppError('Please add a rating between 1 and 5', 400, 'INVALID_INPUT');
    }

    const product = await Product.findByPk(productId, {
        include: [{ model: ProductVariant, as: 'variants' }]
    });

    if (!product) throw new AppError('Product not found', 404, 'NOT_FOUND');

    // Check if review already exists
    const existingReview = await Review.findOne({
        where: { user_id: userId, product_id: productId }
    });

    if (existingReview) {
        throw new AppError('You have already reviewed this product', 400, 'DUPLICATE_REVIEW');
    }

    // TRD 10.1: Verified Purchase Enforcement via standard Sequelize relations
    const variantIds = product.variants ? product.variants.map(v => v.id) : [];

    const deliveredStatus = await OrderStatus.findOne({ where: { name: 'delivered' } });

    let isVerifiedPurchase = false;

    if (deliveredStatus && variantIds.length > 0) {
        const pastOrders = await Order.findOne({
            where: { user_id: userId, status_id: deliveredStatus.id },
            include: [{
                model: OrderItem,
                as: 'items', // Make sure alias maps in index.js to OrderItem
                where: { variant_id: { [Op.in]: variantIds } }
            }]
        });

        if (pastOrders) {
            isVerifiedPurchase = true;
        }
    }

    const review = await Review.create({
        user_id: userId,
        product_id: productId,
        rating: Number(rating),
        comment,
        is_verified_purchase: isVerifiedPurchase
    });

    res.status(201).json({ success: true, data: review });
});

// @desc    Delete review
// @route   DELETE /api/v1/reviews/:id
// @access  Private (User or Admin)
exports.deleteReview = asyncHandler(async (req, res, next) => {
    const action = 'REVIEW_DELETE';
    const mobile = req.user.mobile_number;
    const reviewId = req.params.id;

    logger.info(`START Review deletion request. REVIEW_ID: ${reviewId}, MOBILE: ${mobile}`, { action, mobile });

    const review = await Review.findByPk(reviewId);

    if (!review) {
        logger.error(`FAILED Review delete: Review not found. REVIEW_ID: ${reviewId}, MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Review not found', 404, 'NOT_FOUND');
    }

    if (review.user_id !== req.user.id && req.user.role !== 'admin') {
        logger.error(`FAILED Review delete: Unauthorized user ${req.user.id} attempting to delete review ${reviewId}`, { action, mobile });
        throw new AppError('Not authorized', 403, 'FORBIDDEN');
    }

    await review.destroy();

    logger.info(`SUCCESS Review deleted successfully. REVIEW_ID: ${reviewId}, MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({ success: true, message: 'Review deleted successfully' });
});

