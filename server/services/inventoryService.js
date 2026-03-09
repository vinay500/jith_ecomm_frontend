const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');
const logger = require('../utils/logger');
const mongoose = require('mongoose');

/**
 * Update stock for a product and log the change
 * @param {string} productId - ID of the product
 * @param {number} quantityChange - Amount to change (positive or negative)
 * @param {string} changeType - Type of change (INWARD, ORDER, etc.)
 * @param {string} referenceId - ID of the related object (Purchase, Order)
 * @param {string} adminId - ID of the admin making change (optional)
 * @param {string} notes - Optional notes
 */
exports.updateStock = async (productId, quantityChange, changeType, referenceId, adminId = null, notes = '') => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const product = await Product.findById(productId).session(session);

        if (!product) {
            throw new Error('Product not found');
        }

        const previousStock = product.stock;
        const newStock = previousStock + quantityChange;

        if (newStock < 0) {
            throw new Error('Insufficient stock');
        }

        // Update product stock
        product.stock = newStock;
        await product.save({ session });

        // Create inventory log
        await InventoryLog.create([{
            product: productId,
            changeType,
            quantityChange,
            previousStock,
            newStock,
            referenceId,
            admin: adminId,
            notes
        }], { session });

        await session.commitTransaction();
        session.endSession();

        logger.info(`Stock updated for ${product.name}: ${previousStock} -> ${newStock} (${changeType})`);

        return { success: true, newStock };
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        logger.error(`Stock update failed: ${error.message}`);
        throw error;
    }
};
