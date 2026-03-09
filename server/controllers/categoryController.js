const asyncHandler = require('../middleware/asyncHandler');
const { Category, Product, sequelize } = require('../models');
const AppError = require('../utils/AppError');
const { deleteS3Object } = require('../utils/s3');
const slugify = require('slugify');

// @desc    Get all categories
// @route   GET /api/v1/categories
// @access  Public
exports.getCategories = asyncHandler(async (req, res, next) => {
    const categories = await Category.findAll({
        order: [['name', 'ASC']]
    });

    res.status(200).json({
        success: true,
        data: categories
    });
});

// @desc    Get single category
// @route   GET /api/v1/categories/:id
// @access  Public
exports.getCategory = asyncHandler(async (req, res, next) => {
    const category = await Category.findByPk(req.params.id);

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
    const { name, description, image_url, s3_key } = req.body;

    const slug = slugify(name, { lower: true });

    const category = await Category.create({
        name,
        slug,
        description,
        image_url,
        s3_key
    });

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

    // If new image is uploaded, we should ideally delete the old one from S3
    // But usually frontend handles the new upload and sends new URL/Key.
    // Cleanup of old orphaned images can be done here if s3_key changes.
    if (req.body.s3_key && category.s3_key && req.body.s3_key !== category.s3_key) {
        await deleteS3Object(category.s3_key);
    }

    if (req.body.name) {
        req.body.slug = slugify(req.body.name, { lower: true });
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
    const category = await Category.findByPk(req.params.id);

    if (!category) {
        throw new AppError('Category not found', 404);
    }

    // Check if category has products
    const productCount = await Product.count({ where: { category_id: category.id } });
    if (productCount > 0) {
        throw new AppError('Cannot delete category with associated products', 400);
    }

    // Coordinated S3 Deletion
    if (category.s3_key) {
        await deleteS3Object(category.s3_key);
    }

    await category.destroy();

    res.status(200).json({
        success: true,
        data: {}
    });
});
