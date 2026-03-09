const { Op } = require('sequelize');
const asyncHandler = require('../middleware/asyncHandler');
const { Product, Category, ProductImage, ProductSpec, sequelize, AdminAuditLog } = require('../models');
const AppError = require('../utils/AppError');
const { deleteS3Object } = require('../utils/s3');

// @desc    Get all products (Listing with Keyset Pagination)
// @route   GET /api/v1/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res, next) => {
    const limit = parseInt(req.query.limit, 10) || 20;
    const { cursor, category, minPrice, maxPrice, sort } = req.query;

    const where = { is_active: true };

    // Keyset Pagination specific for 'created_at DESC' or other cursor-based limits
    // In a generic implementation, if cursor exists, we fetch items matching cursor logic
    if (cursor) {
        where.created_at = { [Op.lt]: new Date(cursor) };
    }

    if (category) {
        where.category_id = category;
    }

    if (minPrice || maxPrice) {
        where.selling_price = {};
        if (minPrice) where.selling_price[Op.gte] = parseFloat(minPrice);
        if (maxPrice) where.selling_price[Op.lte] = parseFloat(maxPrice);
    }

    let order = [['created_at', 'DESC']];
    if (sort === 'price_asc') order = [['selling_price', 'ASC']];
    else if (sort === 'price_desc') order = [['selling_price', 'DESC']];
    else if (sort === 'rating') order = [['average_rating', 'DESC']];
    else if (sort === 'popular') order = [['total_sold', 'DESC']];

    const products = await Product.findAll({
        where,
        limit,
        order,
        include: [
            {
                model: ProductImage,
                as: 'images',
                where: { is_primary: true },
                required: false, // Don't exclude products without primary images
                attributes: ['url']
            },
            {
                model: Category,
                attributes: ['name', 'slug']
            }
        ],
        attributes: [
            'id', 'name', 'slug', 'mrp', 'selling_price',
            'discount_percent', 'average_rating', 'review_count', 'created_at'
        ]
    });

    let nextCursor = null;
    if (products.length === limit) {
        nextCursor = products[products.length - 1].created_at.toISOString();
    }

    res.status(200).json({
        success: true,
        data: products,
        nextCursor
    });
});

// @desc    Autocomplete Search Products
// @route   GET /api/v1/products/search
// @access  Public
exports.searchProducts = asyncHandler(async (req, res, next) => {
    const { q } = req.query;

    if (!q || q.length < 2) {
        return res.status(200).json({ success: true, data: [] });
    }

    // Secure search query preparation (to_tsquery parsing logic handled safely)
    const formattedQuery = q.trim().split(/\s+/).join(' | ');

    // Use raw tsvector search logic with ts_rank
    const products = await Product.findAll({
        where: sequelize.literal(`"search_vector" @@ to_tsquery('english', ${sequelize.escape(formattedQuery)})`),
        attributes: [
            'id', 'name', 'slug', 'selling_price',
            [
                sequelize.literal(`ts_rank(search_vector, to_tsquery('english', ${sequelize.escape(formattedQuery)}))`),
                'rank'
            ]
        ],
        order: [[sequelize.col('rank'), 'DESC']],
        limit: 8,
        include: [
            {
                model: ProductImage,
                as: 'images',
                where: { is_primary: true },
                required: false,
                attributes: ['url']
            },
            {
                model: Category,
                attributes: ['name']
            }
        ]
    });

    res.status(200).json({
        success: true,
        data: products
    });
});

// @desc    Get single product
// @route   GET /api/v1/products/:id
// @access  Public
exports.getProduct = asyncHandler(async (req, res, next) => {
    const product = await Product.findByPk(req.params.id, {
        include: [
            { model: ProductImage, as: 'images', attributes: ['url', 'is_primary', 'sort_order'] },
            { model: ProductSpec, as: 'specs' },
            { model: Category, attributes: ['id', 'name', 'slug'] }
        ]
    });

    if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    res.status(200).json({ success: true, data: product });
});

// @desc    Create new product
// @route   POST /api/v1/products
// @access  Private/Admin
exports.createProduct = asyncHandler(async (req, res, next) => {
    const product = await Product.create(req.body);
    // Real implementation would also create ProductImages, ProductSpecs here using a Transaction
    res.status(201).json({ success: true, data: product });
});

// @desc    Update product
// @route   PUT /api/v1/products/:id
// @access  Private/Admin
exports.updateProduct = asyncHandler(async (req, res, next) => {
    let product = await Product.findByPk(req.params.id);

    if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    product = await product.update(req.body);

    res.status(200).json({ success: true, data: product });
});

// @desc    Delete product
// @route   DELETE /api/v1/products/:id
// @access  Private/Admin
exports.deleteProduct = asyncHandler(async (req, res, next) => {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    // Coordinated S3 Deletion: find all associated images first
    const images = await ProductImage.findAll({ where: { product_id: product.id } });

    // We can delete from S3 in parallel to stay efficient
    await Promise.all(images.map(img => deleteS3Object(img.s3_key)));

    await product.destroy();

    // TRD 8.4: Log High Risk Admin Action
    await AdminAuditLog.create({
        admin_user_id: req.user.id,
        action: 'DELETE_PRODUCT',
        target_id: product.id,
        changes: {
            before: product.toJSON(),
            after: null
        }
    });

    res.status(200).json({ success: true, data: {} });
});
