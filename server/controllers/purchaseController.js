const asyncHandler = require('../middleware/asyncHandler');
const { sequelize, Inventory, InventoryLog, ProductVariant, Warehouse, InventoryChangeType } = require('../models');
const AppError = require('../utils/AppError');

// Helper to get change type ID
const getChangeTypeId = async (name) => {
    let type = await InventoryChangeType.findOne({ where: { name } });
    if (!type) {
        type = await InventoryChangeType.create({ name });
    }
    return type.id;
};

// @desc    Add stock to a warehouse (Restock / Purchase)
// @route   POST /api/v1/purchases/restock
// @access  Private/Admin
exports.createPurchase = asyncHandler(async (req, res, next) => {
    const { warehouse_id, items, notes, supplier_details } = req.body;

    if (!warehouse_id) throw new AppError('Warehouse ID required', 400);
    if (!items || items.length === 0) throw new AppError('At least one item is required to restock', 400);

    const warehouse = await Warehouse.findByPk(warehouse_id);
    if (!warehouse) throw new AppError('Warehouse not found', 404);

    const changeTypeId = await getChangeTypeId('restock');

    const result = await sequelize.transaction(async (t) => {
        const processedItems = [];

        for (const item of items) {
            const { variant_id, quantity } = item;
            if (!variant_id || !quantity || quantity <= 0) continue;

            const variant = await ProductVariant.findByPk(variant_id, { transaction: t });
            if (!variant) throw new AppError(`Variant ${variant_id} not found`, 404);

            let inventory = await Inventory.findOne({
                where: { variant_id, warehouse_id },
                lock: t.LOCK.UPDATE,
                transaction: t
            });

            let oldStock = 0;
            if (!inventory) {
                inventory = await Inventory.create({
                    variant_id,
                    warehouse_id,
                    available_quantity: quantity
                }, { transaction: t });
            } else {
                oldStock = inventory.available_quantity;
                inventory.available_quantity += quantity;
                await inventory.save({ transaction: t });
            }

            await InventoryLog.create({
                variant_id,
                warehouse_id,
                change_type_id: changeTypeId,
                quantity_change: quantity,
                previous_quantity: oldStock,
                new_quantity: inventory.available_quantity,
                reference_id: req.user.id, // who triggered this
                notes: notes || `Restock from supplier: ${supplier_details || 'Unknown'}`
            }, { transaction: t });

            processedItems.push({ variant_id, added: quantity, new_total: inventory.available_quantity });
        }

        return processedItems;
    });

    res.status(201).json({ success: true, message: 'Stock added successfully', data: result });
});


// @desc    Get all inventory logs (Purchase History / Restocks)
// @route   GET /api/v1/purchases
// @access  Private/Admin
exports.getPurchases = asyncHandler(async (req, res, next) => {
    const logs = await InventoryLog.findAll({
        include: [
            {
                model: ProductVariant,
                as: 'variant',
                attributes: ['sku', 'price'],
                include: [{ model: Product, as: 'product', attributes: ['name'] }]
            },
            { model: Warehouse, as: 'warehouse', attributes: ['name', 'code'] },
            { model: InventoryChangeType, as: 'change_type', attributes: ['name'] }
        ],
        where: {
            '$change_type.name$': 'restock'
        },
        order: [['created_at', 'DESC']]
    });

    res.status(200).json({ success: true, count: logs.length, data: logs });
});

exports.receivePurchase = asyncHandler(async (req, res, next) => {
    res.status(400).json({ success: false, message: 'Deprecated. Use direct restock POST /api/v1/purchases/restock' });
});

exports.getPurchaseById = asyncHandler(async (req, res, next) => {
    res.status(400).json({ success: false, message: 'Deprecated. Check inventory logs directly.' });
});
