const asyncHandler = require('../middleware/asyncHandler');
const { sequelize, Purchase, PurchaseItem, Product, InventoryLog } = require('../models');
const AppError = require('../utils/AppError');

// @desc    Create new purchase (Restock pending)
// @route   POST /api/v1/purchases
// @access  Private/Admin
exports.createPurchase = asyncHandler(async (req, res, next) => {
    const { supplier_name, supplier_invoice_number, supplier_invoice_url, notes, items } = req.body;

    if (!items || items.length === 0) {
        throw new AppError('Purchase must contain at least one item', 400, 'INVALID_INPUT');
    }

    const result = await sequelize.transaction(async (t) => {
        let total_cost = 0;

        const purchase = await Purchase.create({
            supplier_name,
            supplier_invoice_number,
            supplier_invoice_url,
            notes,
            created_by: req.user.id,
            status: 'pending' // Stock isn't immediately added until "received"
        }, { transaction: t });

        for (const item of items) {
            const line_total = parseFloat(item.quantity) * parseFloat(item.unit_cost);
            total_cost += line_total;

            await PurchaseItem.create({
                purchase_id: purchase.id,
                product_id: item.product_id,
                quantity: item.quantity,
                unit_cost: item.unit_cost,
                line_total
            }, { transaction: t });
        }

        purchase.total_cost = total_cost;
        await purchase.save({ transaction: t });

        return purchase;
    });

    res.status(201).json({ success: true, data: result });
});

// @desc    Mark purchase as received and update stock
// @route   PUT /api/v1/purchases/:id/receive
// @access  Private/Admin
exports.receivePurchase = asyncHandler(async (req, res, next) => {
    const result = await sequelize.transaction(async (t) => {
        const purchase = await Purchase.findByPk(req.params.id, {
            include: [{ model: PurchaseItem, as: 'items' }],
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        if (!purchase) throw new AppError('Purchase not found', 404, 'NOT_FOUND');
        if (purchase.status === 'received') throw new AppError('Purchase is already received', 400, 'INVALID_STATE');

        purchase.status = 'received';
        await purchase.save({ transaction: t });

        // Update Inventory atomically
        for (const item of purchase.items) {
            const product = await Product.findByPk(item.product_id, { lock: t.LOCK.UPDATE, transaction: t });
            if (!product) continue;

            const oldStock = product.stock;
            product.stock += item.quantity;
            await product.save({ transaction: t });

            await InventoryLog.create({
                product_id: product.id,
                stock_before: oldStock,
                stock_after: product.stock,
                change_amount: item.quantity,
                reason: 'restock',
                reference_id: purchase.id,
                reference_type: 'Purchase',
                performed_by: req.user.id,
                notes: `Received from supplier ${purchase.supplier_name}`
            }, { transaction: t });
        }

        return purchase;
    });

    res.status(200).json({ success: true, message: 'Stock received and inventory updated', data: result });
});

// @desc    Get all purchases (Admin history)
// @route   GET /api/v1/purchases
// @access  Private/Admin
exports.getPurchases = asyncHandler(async (req, res, next) => {
    const purchases = await Purchase.findAll({
        order: [['created_at', 'DESC']]
    });
    res.status(200).json({ success: true, data: purchases });
});

// @desc    Get purchase details
// @route   GET /api/v1/purchases/:id
// @access  Private/Admin
exports.getPurchaseById = asyncHandler(async (req, res, next) => {
    const purchase = await Purchase.findByPk(req.params.id, {
        include: [
            {
                model: PurchaseItem,
                as: 'items',
                include: [{ model: Product, attributes: ['name', 'slug'] }]
            }
        ]
    });
    if (!purchase) throw new AppError('Purchase not found', 404, 'NOT_FOUND');
    res.status(200).json({ success: true, data: purchase });
});
