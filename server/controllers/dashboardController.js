const asyncHandler = require('../middleware/asyncHandler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const logger = require('../utils/logger');

// @desc    Get dashboard stats
// @route   GET /api/v1/dashboard/stats
// @access  Private/Admin
exports.getStats = asyncHandler(async (req, res, next) => {
    const totalRevenue = await Order.aggregate([
        { $match: { isPaid: true } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const lowStockProducts = await Product.countDocuments({ stock: { $lt: 10 } });

    // Sales over time (last 7 days)
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const salesOverTime = await Order.aggregate([
        { $match: { isPaid: true, createdAt: { $gte: last7Days } } },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                revenue: { $sum: "$totalPrice" }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
        success: true,
        data: {
            revenue: totalRevenue[0] ? totalRevenue[0].total : 0,
            orders: totalOrders,
            users: totalUsers,
            lowStock: lowStockProducts,
            salesOverTime
        }
    });
});

// @desc    Get low stock products
// @route   GET /api/v1/dashboard/low-stock
// @access  Private/Admin
exports.getLowStockProducts = asyncHandler(async (req, res, next) => {
    const products = await Product.find({ stock: { $lt: 10 } }).select('name stock category');
    res.status(200).json({ success: true, data: products });
});
