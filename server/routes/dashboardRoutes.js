const express = require('express');
const {
    getStats,
    getLowStockProducts,
    downloadOrdersCSV
} = require('../controllers/dashboardController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin')); // Can be expanded or split into sub-admin roles later

router.get('/stats', getStats);
router.get('/low-stock', getLowStockProducts);
router.get('/reports/orders', downloadOrdersCSV);

module.exports = router;
