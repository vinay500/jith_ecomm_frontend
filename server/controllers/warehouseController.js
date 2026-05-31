const asyncHandler = require('../middleware/asyncHandler');
const { Warehouse } = require('../models');
const AppError = require('../utils/AppError');

// @desc    Get all warehouses
// @route   GET /api/v1/warehouses
// @access  Private/Admin
exports.getWarehouses = asyncHandler(async (req, res) => {
    const warehouses = await Warehouse.findAll({
        order: [['name', 'ASC']]
    });

    res.status(200).json({
        success: true,
        count: warehouses.length,
        data: warehouses
    });
});

// @desc    Get single warehouse
// @route   GET /api/v1/warehouses/:id
// @access  Private/Admin
exports.getWarehouse = asyncHandler(async (req, res) => {
    const warehouse = await Warehouse.findByPk(req.params.id);

    if (!warehouse) {
        throw new AppError('Warehouse not found', 404);
    }

    res.status(200).json({
        success: true,
        data: warehouse
    });
});

// @desc    Create warehouse
// @route   POST /api/v1/warehouses
// @access  Private/Admin
exports.createWarehouse = asyncHandler(async (req, res) => {
    // TRD: Enforce single warehouse limit
    const existingCount = await Warehouse.count();
    if (existingCount >= 1) {
        throw new AppError('Only one warehouse is permitted in the system currently.', 400);
    }

    const warehouse = await Warehouse.create(req.body);

    res.status(201).json({
        success: true,
        data: warehouse
    });
});

// @desc    Update warehouse
// @route   PUT /api/v1/warehouses/:id
// @access  Private/Admin
exports.updateWarehouse = asyncHandler(async (req, res) => {
    let warehouse = await Warehouse.findByPk(req.params.id);

    if (!warehouse) {
        throw new AppError('Warehouse not found', 404);
    }

    warehouse = await warehouse.update(req.body);

    res.status(200).json({
        success: true,
        data: warehouse
    });
});

// @desc    Delete warehouse
// @route   DELETE /api/v1/warehouses/:id
// @access  Private/Admin
exports.deleteWarehouse = asyncHandler(async (req, res) => {
    const warehouse = await Warehouse.findByPk(req.params.id);

    if (!warehouse) {
        throw new AppError('Warehouse not found', 404);
    }

    await warehouse.destroy();

    res.status(200).json({
        success: true,
        data: {}
    });
});
