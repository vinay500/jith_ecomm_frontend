const mongoose = require('mongoose');

const InventoryLogSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.ObjectId,
        ref: 'Product',
        required: true
    },
    changeType: {
        type: String,
        required: true,
        enum: ['INWARD', 'ORDER', 'CANCEL', 'RETURN', 'ADJUSTMENT']
    },
    quantityChange: {
        type: Number,
        required: true
    },
    previousStock: {
        type: Number,
        required: true
    },
    newStock: {
        type: Number,
        required: true
    },
    referenceId: {
        type: mongoose.Schema.ObjectId,
        required: false // Could be Order ID, Purchase ID, etc.
    },
    admin: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: false
    },
    notes: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('InventoryLog', InventoryLogSchema);
