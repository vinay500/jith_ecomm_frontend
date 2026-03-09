const { Op, fn, col } = require('sequelize');
const NodeCache = require('node-cache');
const { format } = require('fast-csv');
const asyncHandler = require('../middleware/asyncHandler');
const { Order, Product, User, sequelize } = require('../models');
const AppError = require('../utils/AppError');

// Analytics cache: standard stats keep for 5 minutes
const analyticsCache = new NodeCache({ stdTTL: 300 });

// @desc    Get dashboard stats (with NodeCache)
// @route   GET /api/v1/dashboard/stats
// @access  Private/Admin
exports.getStats = asyncHandler(async (req, res, next) => {
    // Check Cache First
    const cachedStats = analyticsCache.get('dashboard_stats');
    if (cachedStats) {
        return res.status(200).json({ success: true, data: cachedStats, cached: true });
    }

    // Calculate fresh stats from PostgreSQL
    const totalRevenueResult = await Order.findOne({
        where: { status: { [Op.notIn]: ['cancelled', 'delivery_failed', 'return_requested', 'returned'] } },
        attributes: [[fn('sum', col('total_amount')), 'total']]
    });
    const totalRevenue = totalRevenueResult ? parseFloat(totalRevenueResult.get('total')) || 0 : 0;

    const totalOrders = await Order.count();
    const totalUsers = await User.count({ where: { role: 'customer' } });
    const lowStockProducts = await Product.count({ where: { stock: { [Op.lt]: 10 }, is_active: true } });

    // Sales over time (last 7 days)
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    // PostgreSQL specific date truncation for aggregation
    const salesOverTime = await Order.findAll({
        where: {
            status: { [Op.notIn]: ['cancelled', 'delivery_failed', 'return_requested', 'returned'] },
            created_at: { [Op.gte]: last7Days }
        },
        attributes: [
            [fn('date_trunc', 'day', col('created_at')), 'date'],
            [fn('sum', col('total_amount')), 'revenue']
        ],
        group: [fn('date_trunc', 'day', col('created_at'))],
        order: [[fn('date_trunc', 'day', col('created_at')), 'ASC']]
    });

    const parsedSales = salesOverTime.map(s => ({
        date: s.get('date').toISOString().split('T')[0],
        revenue: parseFloat(s.get('revenue'))
    }));

    const statsData = {
        revenue: totalRevenue,
        orders: totalOrders,
        users: totalUsers,
        lowStock: lowStockProducts,
        salesOverTime: parsedSales
    };

    // Store in cache
    analyticsCache.set('dashboard_stats', statsData);

    res.status(200).json({ success: true, data: statsData, cached: false });
});

// @desc    Get low stock products
// @route   GET /api/v1/dashboard/low-stock
// @access  Private/Admin
exports.getLowStockProducts = asyncHandler(async (req, res, next) => {
    const products = await Product.findAll({
        where: { stock: { [Op.lt]: 10 }, is_active: true },
        attributes: ['id', 'name', 'stock', 'category_id']
    });
    res.status(200).json({ success: true, data: products });
});

// @desc    Download Streaming CSV Orders Report
// @route   GET /api/v1/dashboard/reports/orders
// @access  Private/Admin
exports.downloadOrdersCSV = asyncHandler(async (req, res, next) => {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="orders_report.csv"');

    // Create CSV stream
    const csvStream = format({ headers: true });
    csvStream.pipe(res);

    // Stream out chunks holding minimal memory
    // Batch size fetches rows effectively in Sequelize without overwhelming memory buffer
    const limit = 500;
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
        const orders = await Order.findAll({
            limit,
            offset,
            order: [['created_at', 'DESC']],
            attributes: ['human_id', 'status', 'total_amount', 'payment_method', 'created_at']
        });

        if (orders.length === 0) {
            hasMore = false;
        } else {
            orders.forEach(order => {
                csvStream.write({
                    OrderID: order.human_id,
                    Status: order.status,
                    TotalAmount: order.total_amount,
                    PaymentMethod: order.payment_method,
                    Date: new Date(order.created_at).toISOString()
                });
            });
            offset += limit;
        }
    }

    csvStream.end();
});
