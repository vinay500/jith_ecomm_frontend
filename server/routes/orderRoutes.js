const express = require('express');
const {
    addOrderItems,
    getOrderById,
    getMyOrders,
    getOrders,
    updateOrderStatus,
    verifyOrderPayment,
    cancelOrder
} = require('../controllers/orderController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, addOrderItems)
    .get(protect, authorize('admin', 'delivery'), getOrders);

router.route('/myorders').get(protect, getMyOrders);
router.route('/verify').post(protect, verifyOrderPayment);

router.route('/:id').get(protect, getOrderById);
router.route('/:id/status').put(protect, authorize('admin', 'delivery'), updateOrderStatus);
router.route('/:id/cancel').put(protect, cancelOrder);

module.exports = router;
