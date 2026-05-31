const { sequelize, Product, InventoryLog } = require('../models');
const logger = require('../utils/logger').createServiceLogger('inventory');

/**
 * Atomically update stock for a product and create an immutable audit log.
 * Must be called inside an existing Sequelize transaction.
 *
 * @param {object} opts
 * @param {string}   opts.productId
 * @param {number}   opts.change       Positive = add, negative = deduct
 * @param {string}   opts.reason       'sale' | 'restock' | 'return' | 'adjustment' | 'correction'
 * @param {string}   opts.referenceId  UUID of the related Order or Purchase
 * @param {string}   opts.referenceType  'Order' | 'Purchase' | 'Manual'
 * @param {string}   opts.performedBy  UUID of the user initiating the change
 * @param {string}   [opts.notes]      Optional free-text note
 * @param {object}   opts.transaction  The Sequelize transaction object (REQUIRED)
 */
exports.updateStock = async ({
    productId,
    change,
    reason,
    referenceId,
    referenceType,
    performedBy,
    notes = '',
    transaction
}) => {
    if (!transaction) {
        throw new Error('updateStock must be called inside a Sequelize transaction');
    }

    // Lock the row to prevent concurrent stock manipulation
    const product = await Product.findByPk(productId, {
        lock: transaction.LOCK.UPDATE,
        transaction
    });

    if (!product) {
        throw new Error(`Product ${productId} not found`);
    }

    const stockBefore = product.stock;
    const stockAfter = stockBefore + change;

    if (stockAfter < 0) {
        throw new Error(`Insufficient stock for product ${product.name}. Available: ${stockBefore}, requested: ${Math.abs(change)}`);
    }

    product.stock = stockAfter;
    if (change < 0) {
        product.total_sold = (product.total_sold || 0) + Math.abs(change);
    }
    await product.save({ transaction });

    await InventoryLog.create({
        product_id: productId,
        stock_before: stockBefore,
        stock_after: stockAfter,
        change_amount: change,
        reason,
        reference_id: referenceId,
        reference_type: referenceType,
        performed_by: performedBy,
        notes
    }, { transaction });

    logger.info(`[InventoryService] Stock for "${product.name}": ${stockBefore} → ${stockAfter} (${reason})`);

    return { stockBefore, stockAfter };
};
