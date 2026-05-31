const express = require('express');
const { getProductReviews, addReview, deleteReview, getAllReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Using mergeParams: true allows products/:productId/reviews routing from productRoutes to funnel here
const router = express.Router({ mergeParams: true });

router.route('/')
    .get(getProductReviews)
    .post(protect, addReview);

// Base route if called from /api/v1/reviews directly
router.route('/admin')
    .get(protect, authorize('admin'), getAllReviews);

router.route('/:id')
    .delete(protect, deleteReview);

module.exports = router;
