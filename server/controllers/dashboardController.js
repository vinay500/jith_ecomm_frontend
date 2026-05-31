const { Op, fn, col } = require('sequelize');
const NodeCache = require('node-cache');
const { format } = require('fast-csv');
const asyncHandler = require('../middleware/asyncHandler');
const { Order, Product, ProductVariant, Inventory, User, OrderStatus, OTP, OtpPurpose, sequelize } = require('../models');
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

    // Get excluded status IDs
    const excludedStatuses = await OrderStatus.findAll({
        where: { status_name: { [Op.in]: ['cancelled', 'delivery_failed', 'return_requested', 'returned'] } },
        attributes: ['id']
    });
    const excludedStatusIds = excludedStatuses.map(s => s.id);

    // Calculate fresh stats from PostgreSQL
    const totalRevenueResult = await Order.findOne({
        where: { status_id: { [Op.notIn]: excludedStatusIds } },
        attributes: [[fn('sum', col('total_amount')), 'total']]
    });
    const totalRevenue = totalRevenueResult ? parseFloat(totalRevenueResult.get('total')) || 0 : 0;

    const totalOrders = await Order.count();
    const totalUsers = await User.count({
        include: [{ association: 'Role', where: { role_name: 'customer' } }]
    });

    const lowStockInventories = await Inventory.count({ where: { available_quantity: { [Op.lt]: 10 } } });

    // Sales over time (last 7 days)
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    // PostgreSQL specific date truncation for aggregation
    const salesOverTime = await Order.findAll({
        where: {
            status_id: { [Op.notIn]: excludedStatusIds },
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

    // OTP Stats
    const totalOtpSent = await OTP.count();
    const last24Hours = new Date();
    last24Hours.setHours(last24Hours.getHours() - 24);
    const otpLast24h = await OTP.count({ where: { created_at: { [Op.gte]: last24Hours } } });
    const otpVerified = await OTP.count({ where: { verified: true } });
    const otpFailed = await OTP.count({ where: { verified: false, attempts: { [Op.gte]: sequelize.col('max_attempts') } } });

    const statsData = {
        revenue: totalRevenue,
        orders: totalOrders,
        users: totalUsers,
        lowStock: lowStockInventories,
        salesOverTime: parsedSales,
        otp: {
            totalSent: totalOtpSent,
            last24h: otpLast24h,
            verified: otpVerified,
            failed: otpFailed,
        }
    };

    // Store in cache
    analyticsCache.set('dashboard_stats', statsData);

    res.status(200).json({ success: true, data: statsData, cached: false });
});

// @desc    Get low stock products
// @route   GET /api/v1/dashboard/low-stock
// @access  Private/Admin
exports.getLowStockProducts = asyncHandler(async (req, res, next) => {
    const inventories = await Inventory.findAll({
        where: { available_quantity: { [Op.lt]: 10 } },
        include: [
            {
                model: ProductVariant,
                as: 'variant',
                attributes: ['id', 'sku'],
                include: [{ model: Product, as: 'product', attributes: ['name', 'is_active'] }]
            }
        ]
    });

    // Format to a flat list for backwards compatibility
    const lowStockList = inventories.map(inv => ({
        id: inv.variant.id,
        name: `${inv.variant.product.name} (${inv.variant.sku})`,
        stock: inv.available_quantity,
    }));

    res.status(200).json({ success: true, data: lowStockList });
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
            include: [
                { model: OrderStatus, attributes: ['status_name'] }
            ],
            attributes: ['order_number', 'total_amount', 'created_at'] // Add payment method association if needed later
        });

        if (orders.length === 0) {
            hasMore = false;
        } else {
            orders.forEach(order => {
                csvStream.write({
                    OrderID: order.order_number,
                    Status: order.OrderStatus ? order.OrderStatus.status_name : 'Unknown',
                    TotalAmount: order.total_amount,
                    Date: new Date(order.created_at).toISOString()
                });
            });
            offset += limit;
        }
    }

    csvStream.end();
});
