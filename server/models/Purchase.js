const mongoose = require('mongoose');

const PurchaseSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.ObjectId,
        ref: 'Product',
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    purchasePrice: {
        type: Number,
        required: true
    },
    supplier: {
        type: String,
        required: true
    },
    invoiceNumber: {
        type: String,
        required: true
    },
    invoiceFile: {
        type: String, // Cloudinary URL
        required: true
    },
    purchaseDate: {
        type: Date,
        default: Date.now
    },
    admin: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Purchase', PurchaseSchema);
