const express = require('express');
const {
    createShipment,
    trackShipment,
    cancelShipment,
    checkPincode
} = require('../controllers/shipmentController');

const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');

// Public route — no auth needed for pincode check
router.get('/pincode/:pincode', checkPincode);

// Authenticated routes
router.use(protect);

// Customer + Admin can track
router.get('/:orderId/track', trackShipment);

// Admin-only routes
router.post('/:orderId/ship', authorize('admin'), createShipment);
router.post('/:orderId/cancel', authorize('admin'), cancelShipment);

module.exports = router;
