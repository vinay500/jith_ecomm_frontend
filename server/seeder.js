const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const logger = require('./utils/logger');

// Load env vars
dotenv.config();

// Load models
const Product = require('./models/Product');
const User = require('./models/User');

// Connect to DB
mongoose.connect(process.env.MONGO_URI);

// Read JSON files (assuming we might export from frontend mockData later or just use objects here)
const products = [
    {
        name: 'NC ProBass X1 Wireless Earbuds',
        category: 'earphones',
        description: 'Premium true wireless earbuds with active noise cancellation, 40-hour battery life, and crystal-clear sound. IPX5 water resistant.',
        mrp: 4999,
        sellingPrice: 1999,
        rating: 4.5,
        reviewCount: 12453,
        thumbnail: 'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=400&q=80',
        images: ['https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=800&q=80'],
        stock: 50,
        inStock: true,
        specs: { 'Driver Size': '13mm', 'Battery': '40 hours', 'Connectivity': 'Bluetooth 5.3', 'Water Resistance': 'IPX5' },
        tags: ['bestseller', 'top-rated']
    },
    {
        name: 'NC SoundWave Neckband Pro',
        category: 'earphones',
        description: 'Ultra-lightweight neckband with deep bass, 30-hour battery, and magnetic earbuds for secure fit during workouts.',
        mrp: 2999,
        sellingPrice: 999,
        rating: 4.3,
        reviewCount: 8721,
        thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'],
        stock: 100,
        inStock: true,
        specs: { 'Driver Size': '10mm', 'Battery': '30 hours', 'Connectivity': 'Bluetooth 5.2', 'Weight': '28g' },
        tags: ['bestseller']
    },
    {
        name: 'NC DeepRelief Massage Gun Pro',
        category: 'massagers',
        description: 'Powerful percussion massage gun with 6 heads, 30 speed levels, and ultra-quiet motor for deep tissue recovery.',
        mrp: 8999,
        sellingPrice: 3999,
        rating: 4.6,
        reviewCount: 6789,
        thumbnail: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400&q=80',
        images: ['https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&q=80'],
        stock: 30,
        inStock: true,
        specs: { 'Speed Levels': '30', 'Heads': '6', 'Battery': '6 hours', 'Noise Level': '<45dB' },
        tags: ['bestseller', 'top-rated']
    }
];

// Import into DB
const importData = async () => {
    try {
        await Product.create(products);
        logger.info('Data Imported...');
        process.exit();
    } catch (err) {
        logger.error(err);
        process.exit(1);
    }
};

// Delete data
const deleteData = async () => {
    try {
        await Product.deleteMany();
        await User.deleteMany();
        logger.info('Data Destroyed...');
        process.exit();
    } catch (err) {
        logger.error(err);
        process.exit(1);
    }
};

if (process.argv[2] === '-i') {
    importData();
} else if (process.argv[2] === '-d') {
    deleteData();
}
