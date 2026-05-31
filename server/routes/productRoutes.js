const express = require('express');
const {
    getProducts,
    getAdminProducts,
    getProduct,
    searchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    updateStock,
    getVariantTypes
} = require('../controllers/productController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const rateLimit = require('express-rate-limit');
const validateRequest = require('../middleware/validateRequest');
const { createProductSchema, updateProductSchema } = require('../validators/productValidators');
const reviewRouter = require('./reviewRoutes');

// Re-route into other resource routers
router.use('/:productSlug/reviews', reviewRouter);

// Rate limiting for listing and search as per TRD
const listingLimiter = rateLimit({ windowMs: 60 * 1000, max: 60 });
const searchLimiter = rateLimit({ windowMs: 60 * 1000, max: 30 });

router.route('/')
    .get(listingLimiter, getProducts)
    .post(protect, authorize('admin'), validateRequest(createProductSchema), createProduct);

// Admin-only: returns ALL products (active + inactive)
router.route('/admin/list')
    .get(protect, authorize('admin'), listingLimiter, getAdminProducts);

router.route('/search')
    .get(searchLimiter, searchProducts);

// Variant types for a category (admin product form)
router.route('/variant-types/:categoryId')
    .get(protect, authorize('admin'), getVariantTypes);

// Slug-based product routes
router.route('/:slug')
    .get(getProduct)
    .put(protect, authorize('admin'), validateRequest(updateProductSchema), updateProduct)
    .delete(protect, authorize('admin'), deleteProduct);

// Stock management for a specific product
router.route('/:slug/stock')
    .put(protect, authorize('admin'), updateStock);

module.exports = router;
