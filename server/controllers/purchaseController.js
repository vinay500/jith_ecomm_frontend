const asyncHandler = require('../middleware/asyncHandler');
const Purchase = require('../models/Purchase');
const inventoryService = require('../services/inventoryService');
const logger = require('../utils/logger');

// @desc    Record a new purchase (Inward Entry)
// @route   POST /api/v1/purchases
// @access  Private/Admin
exports.createPurchase = asyncHandler(async (req, res, next) => {
    const { product, quantity, purchasePrice, supplier, invoiceNumber, invoiceFile } = req.body;

    // 1. Create purchase record
    const purchase = await Purchase.create({
        product,
        quantity,
        purchasePrice,
        supplier,
        invoiceNumber,
        invoiceFile,
        admin: req.user.id
    });

    // 2. Update inventory
    await inventoryService.updateStock(
        product,
        quantity,
        'INWARD',
        purchase._id,
        req.user.id,
        `Purchase Inward: Inv #${invoiceNumber}`
    );

    res.status(201).json({ success: true, data: purchase });
});

// @desc    Get all purchases
// @route   GET /api/v1/purchases
// @access  Private/Admin
exports.getPurchases = asyncHandler(async (req, res, next) => {
    const purchases = await Purchase.find().populate('product', 'name category').sort('-createdAt');

    res.status(200).json({ success: true, count: purchases.length, data: purchases });
});
