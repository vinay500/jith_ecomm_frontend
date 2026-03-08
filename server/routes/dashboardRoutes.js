const express = require('express');
const { getStats, getLowStockProducts } = require('../controllers/dashboardController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/low-stock', getLowStockProducts);

module.exports = router;
