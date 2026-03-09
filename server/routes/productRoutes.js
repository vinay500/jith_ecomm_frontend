const express = require('express');
const {
    getProducts,
    getProduct,
    searchProducts,
    createProduct,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const rateLimit = require('express-rate-limit');
const validateRequest = require('../middleware/validateRequest');
const { createProductSchema, updateProductSchema } = require('../validators/productValidators');

// Rate limiting for listing and search as per TRD
const listingLimiter = rateLimit({ windowMs: 60 * 1000, max: 60 });
const searchLimiter = rateLimit({ windowMs: 60 * 1000, max: 30 });

router.route('/')
    .get(listingLimiter, getProducts)
    .post(protect, authorize('admin'), validateRequest(createProductSchema), createProduct);

router.route('/search')
    .get(searchLimiter, searchProducts);

router.route('/:id')
    .get(getProduct)
    .put(protect, authorize('admin'), validateRequest(updateProductSchema), updateProduct)
    .delete(protect, authorize('admin'), deleteProduct);

module.exports = router;
