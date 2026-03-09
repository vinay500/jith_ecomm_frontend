const { Op } = require('sequelize');
const asyncHandler = require('../middleware/asyncHandler');
const { Review, Product, Order, sequelize } = require('../models');
const AppError = require('../utils/AppError');

// @desc    Get all reviews for a product
// @route   GET /api/v1/products/:productId/reviews
// @access  Public
exports.getProductReviews = asyncHandler(async (req, res, next) => {
    const reviews = await Review.findAll({
        where: { product_id: req.params.productId },
        include: [{ association: 'User', attributes: ['name'] }],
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

    const product = await Product.findByPk(productId);
    if (!product) throw new AppError('Product not found', 404, 'NOT_FOUND');

    // Check if review already exists
    const existingReview = await Review.findOne({
        where: { user_id: userId, product_id: productId }
    });

    if (existingReview) {
        throw new AppError('You have already reviewed this product', 400, 'DUPLICATE_REVIEW');
    }

    // TRD 10.1: Verified Purchase Enforcement via Raw PostgreSQL JOIN
    const [results] = await sequelize.query(`
        SELECT 1 FROM orders o
        JOIN LATERAL jsonb_array_elements(o.order_items) AS oi ON true
        WHERE o.user_id = :userId
          AND (oi->>'product_id')::uuid = :productId
          AND o.status = 'delivered'
        LIMIT 1;
    `, {
        replacements: { userId, productId }
    });

    const isVerifiedPurchase = results.length > 0;

    const review = await Review.create({
        user_id: userId,
        product_id: productId,
        rating: Number(rating),
        comment,
        is_verified_purchase: isVerifiedPurchase
    });

    // Rating recalculation happens automatically via Review.afterSave hooks defined in the model

    res.status(201).json({ success: true, data: review });
});

// @desc    Delete review
// @route   DELETE /api/v1/reviews/:id
// @access  Private (User or Admin)
exports.deleteReview = asyncHandler(async (req, res, next) => {
    const review = await Review.findByPk(req.params.id);

    if (!review) throw new AppError('Review not found', 404, 'NOT_FOUND');

    if (review.user_id !== req.user.id && req.user.role !== 'admin') {
        throw new AppError('Not authorized', 403, 'FORBIDDEN');
    }

    await review.destroy();

    res.status(200).json({ success: true, message: 'Review deleted successfully' });
});
