const express = require('express');
const {
    createPurchase,
    receivePurchase,
    getPurchases,
    getPurchaseById
} = require('../controllers/purchaseController');

const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');

// All purchase routes are locked to Admin level users
router.use(protect, authorize('admin'));

router.route('/')
    .post(createPurchase)
    .get(getPurchases);

router.route('/:id')
    .get(getPurchaseById);

router.route('/:id/receive')
    .put(receivePurchase);

module.exports = router;
