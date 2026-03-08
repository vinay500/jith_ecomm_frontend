const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
}, {
    timestamps: true,
});

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a product name'],
        trim: true,
        maxlength: [100, 'Name cannot be more than 100 characters']
    },
    category: {
        type: String,
        required: [true, 'Please add a category'],
        enum: ['earphones', 'massagers']
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    mrp: {
        type: Number,
        required: [true, 'Please add MRP']
    },
    sellingPrice: {
        type: Number,
        required: [true, 'Please add selling price']
    },
    rating: {
        type: Number,
        default: 0
    },
    reviewCount: {
        type: Number,
        default: 0
    },
    reviews: [reviewSchema],
    thumbnail: {
        type: String,
        required: [true, 'Please add a thumbnail URL']
    },
    images: [String],
    stock: {
        type: Number,
        required: [true, 'Please add stock level'],
        default: 0
    },
    specs: {
        type: Map,
        of: String
    },
    tags: [String]
}, {
    timestamps: true
});

module.exports = mongoose.model('Product', ProductSchema);
