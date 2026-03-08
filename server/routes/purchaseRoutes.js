const express = require('express');
const {
    createPurchase,
    getPurchases
} = require('../controllers/purchaseController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router
    .route('/')
    .get(getPurchases)
    .post(createPurchase);

module.exports = router;
