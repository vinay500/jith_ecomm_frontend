const express = require('express');
const { getAssignedOrders, updateDeliveryStatus } = require('../controllers/deliveryController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('delivery')); // Only delivery-role users can access this layer

router.route('/orders')
    .get(getAssignedOrders);

router.route('/orders/:humanId/status')
    .put(updateDeliveryStatus);

module.exports = router;
