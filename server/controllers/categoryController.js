const asyncHandler = require('../middleware/asyncHandler');
const { Category, Product, sequelize } = require('../models');
const AppError = require('../utils/AppError');
const slugify = require('slugify');
const logger = require('../utils/logger');

// @desc    Get all categories
// @route   GET /api/v1/categories
// @access  Public
exports.getCategories = asyncHandler(async (req, res, next) => {
    const categories = await Category.findAll({
        order: [['name', 'ASC']],
        include: [{ model: Category, as: 'subcategories' }]
    });

    // You could arguably structure this into a tree, but a flat list with parent_ids
    // and subcategories included is usually sufficient for frontend rendering.
    res.status(200).json({
        success: true,
        data: categories
    });
});

// @desc    Get single category
// @route   GET /api/v1/categories/:id
// @access  Public
exports.getCategory = asyncHandler(async (req, res, next) => {
    const category = await Category.findByPk(req.params.id, {
        include: [
            { model: Category, as: 'parent' },
            { model: Category, as: 'subcategories' }
        ]
    });

    if (!category) {
        throw new AppError('Category not found', 404);
    }

    res.status(200).json({
        success: true,
        data: category
    });
});

// @desc    Create category
// @route   POST /api/v1/categories
// @access  Private/Admin
exports.createCategory = asyncHandler(async (req, res, next) => {
    const { name, parent_id } = req.body;
    const action = 'ADMIN_CATEGORY_CREATE';
    const mobile = req.user.mobile_number;

    logger.info(`START Admin category creation. Body: ${JSON.stringify(req.body)}. NAME: ${name}, MOBILE: ${mobile}`, { action, mobile });

    if (!name) {
        logger.error(`FAILED Category create: Missing name.`, { action, mobile });
        throw new AppError('Category name is required', 400);
    }

    const slug = slugify(name, { lower: true, strict: true });
    logger.info(`STEP Generated slug: ${slug}`, { action, mobile });

    if (parent_id) {
        const parent = await Category.findByPk(parent_id);
        if (!parent) {
            logger.error(`FAILED Category create: Parent not found. PARENT_ID: ${parent_id}`, { action, mobile });
            throw new AppError('Parent category not found', 404);
        }
    }

    const category = await Category.create({
        name,
        slug,
        parent_id: parent_id || null
    });

    logger.info(`SUCCESS Category created successfully. CATEGORY_ID: ${category.id}, MOBILE: ${mobile}`, { action, mobile });
    res.status(201).json({
        success: true,
        data: category
    });
});


// @desc    Update category
// @route   PUT /api/v1/categories/:id
// @access  Private/Admin
exports.updateCategory = asyncHandler(async (req, res, next) => {
    let category = await Category.findByPk(req.params.id);

    if (!category) {
        throw new AppError('Category not found', 404);
    }

    if (req.body.name) {
        req.body.slug = slugify(req.body.name, { lower: true, strict: true });
    }

    if (req.body.parent_id) {
        if (req.body.parent_id == category.id) {
            throw new AppError('Category cannot be its own parent', 400);
        }
        const parent = await Category.findByPk(req.body.parent_id);
        if (!parent) {
            throw new AppError('Parent category not found', 404);
        }
    }

    category = await category.update(req.body);

    res.status(200).json({
        success: true,
        data: category
    });
});

// @desc    Delete category
// @route   DELETE /api/v1/categories/:id
// @access  Private/Admin
exports.deleteCategory = asyncHandler(async (req, res, next) => {
    const categoryId = req.params.id;
    const action = 'ADMIN_CATEGORY_DELETE';
    const mobile = req.user.mobile_number;

    logger.info(`START Admin category deletion request. CATEGORY_ID: ${categoryId}, MOBILE: ${mobile}`, { action, mobile });

    const category = await Category.findByPk(categoryId);

    if (!category) {
        logger.error(`FAILED Category delete: Not found. CATEGORY_ID: ${categoryId}`, { action, mobile });
        throw new AppError('Category found', 404);
    }

    const productCount = await Product.count({ where: { category_id: category.id } });
    if (productCount > 0) {
        logger.error(`FAILED Category delete: Constraint violation (Products). COUNT: ${productCount}`, { action, mobile });
        throw new AppError('Cannot delete category with associated products', 400);
    }

    const subcategoryCount = await Category.count({ where: { parent_id: category.id } });
    if (subcategoryCount > 0) {
        logger.error(`FAILED Category delete: Constraint violation (Subcategories). COUNT: ${subcategoryCount}`, { action, mobile });
        throw new AppError('Cannot delete category with associated subcategories', 400);
    }

    await category.destroy();

    logger.info(`SUCCESS Category deleted successfully. CATEGORY_ID: ${categoryId}, MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({
        success: true,
        data: {}
    });
});

