const express = require('express');
const {
    getWarehouses,
    getWarehouse,
    createWarehouse,
    updateWarehouse,
    deleteWarehouse
} = require('../controllers/warehouseController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

// All warehouse routes are admin-only
router.use(protect, authorize('admin'));

router.route('/')
    .get(getWarehouses)
    .post(createWarehouse);

router.route('/:id')
    .get(getWarehouse)
    .put(updateWarehouse)
    .delete(deleteWarehouse);

module.exports = router;
