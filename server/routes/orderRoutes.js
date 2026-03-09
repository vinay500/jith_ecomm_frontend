const express = require('express');
const {
    checkout,
    getOrderById,
    getMyOrders,
    cancelOrder,
    getInvoice,
    updateOrderStatus
} = require('../controllers/orderController');

const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { checkoutSchema } = require('../validators/orderValidators');

router.use(protect);

router.route('/checkout').post(validateRequest(checkoutSchema), checkout);
router.route('/myorders').get(getMyOrders);
router.route('/:id').get(getOrderById);
router.route('/:id/invoice').get(getInvoice);
router.route('/:id/status').put(authorize('admin', 'delivery'), updateOrderStatus);
router.route('/:id/cancel').put(cancelOrder);

module.exports = router;
