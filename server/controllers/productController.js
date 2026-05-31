const { Op } = require('sequelize');
const asyncHandler = require('../middleware/asyncHandler');
const { Product, Category, ProductVariant, ProductImage, ProductSpecification, ProductState, Inventory, Warehouse, VariantType, VariantValue, CategoryVariantType, ProductVariantValue, Review, User, sequelize } = require('../models');
const AppError = require('../utils/AppError');
const { deleteS3Object } = require('../utils/s3');
const slugify = require('slugify');
const logger = require('../utils/logger');

// Helper: Build processed product list with stock & pricing data
const processProductList = (products) => {
    return products.map(p => {
        const product = p.toJSON();
        let totalStock = 0;
        let minPrice = 0;
        let maxComparePrice = 0;

        // Calculate dynamic rating and review count
        let average_rating = product.average_rating || 0;
        let review_count = product.review_count || 0;
        if (product.reviews && product.reviews.length > 0) {
            review_count = product.reviews.length;
            const sum = product.reviews.reduce((acc, curr) => acc + curr.rating, 0);
            average_rating = (sum / review_count).toFixed(1);
        }

        if (product.variants && product.variants.length > 0) {
            product.variants.forEach(v => {
                // Aggregate inventory stock from all warehouses
                if (v.Inventories && v.Inventories.length > 0) {
                    totalStock += v.Inventories.reduce((acc, inv) => acc + (inv.available_quantity || 0), 0);
                }
            });
            const prices = product.variants.map(v => parseFloat(v.price) || 0);
            minPrice = Math.min(...prices);
            const comparePrices = product.variants
                .map(v => parseFloat(v.compare_at_price) || 0)
                .filter(p => p > 0);
            maxComparePrice = comparePrices.length > 0 ? Math.max(...comparePrices) : 0;
        }

        // Use product-level MRP if set, otherwise use variant compare_at_price
        const mrp = parseFloat(product.mrp) || maxComparePrice || minPrice;

        return {
            ...product,
            stock: totalStock,
            sellingPrice: minPrice,
            mrp: mrp,
            inStock: totalStock > 0,
            discount: mrp > minPrice ? Math.round(((mrp - minPrice) / mrp) * 100) : 0,
            category: product.category ? product.category.name : 'Uncategorized',
            average_rating,
            review_count
        };
    });
};

// Common product includes for listing
const listingIncludes = (variantWhere = {}) => [
    {
        model: ProductVariant,
        as: 'variants',
        where: Object.keys(variantWhere).length > 0 ? variantWhere : undefined,
        required: false,
        include: [{
            model: Inventory,
            required: false,
            attributes: ['available_quantity', 'reserved_quantity']
        }]
    },
    {
        model: ProductImage,
        as: 'images',
        where: { is_primary: true },
        required: false,
        attributes: ['image_url']
    },
    {
        model: Category,
        as: 'category',
        attributes: ['name', 'slug']
    },
    {
        model: Review,
        as: 'reviews',
        attributes: ['rating']
    }
];

// @desc    Get all products (Public - active only, Keyset Pagination)
// @route   GET /api/v1/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res, next) => {
    const limit = parseInt(req.query.limit, 10) || 20;
    const { cursor, category, minPrice, maxPrice, sort } = req.query;

    const where = { is_active: true };

    if (cursor) {
        where.created_at = { [Op.lt]: new Date(cursor) };
    }

    if (category) {
        where.category_id = category;
    }

    const variantWhere = {};
    if (minPrice || maxPrice) {
        variantWhere.price = {};
        if (minPrice) variantWhere.price[Op.gte] = parseFloat(minPrice);
        if (maxPrice) variantWhere.price[Op.lte] = parseFloat(maxPrice);
    }

    let order = [['created_at', 'DESC']];

    const products = await Product.findAll({
        where,
        limit,
        order,
        include: listingIncludes(variantWhere),
        attributes: ['id', 'name', 'slug', 'brand', 'mrp', 'created_at', 'is_active', 'average_rating', 'review_count']
    });

    const processedProducts = processProductList(products);

    let nextCursor = null;
    if (products.length === limit) {
        nextCursor = products[products.length - 1].created_at.toISOString();
    }

    res.status(200).json({
        success: true,
        data: processedProducts,
        nextCursor
    });
});

// @desc    Get all products for admin (active + inactive)
// @route   GET /api/v1/products/admin/list
// @access  Private/Admin
exports.getAdminProducts = asyncHandler(async (req, res, next) => {
    const limit = parseInt(req.query.limit, 10) || 50;
    const { cursor, category, status } = req.query;

    const where = {};

    if (cursor) {
        where.created_at = { [Op.lt]: new Date(cursor) };
    }

    if (category) {
        where.category_id = category;
    }

    // Allow filtering by active/inactive status
    if (status === 'active') {
        where.is_active = true;
    } else if (status === 'inactive') {
        where.is_active = false;
    }
    // If no status filter, show all products

    let order = [['created_at', 'DESC']];

    const products = await Product.findAll({
        where,
        limit,
        order,
        include: listingIncludes(),
        attributes: ['id', 'name', 'slug', 'brand', 'mrp', 'created_at', 'is_active', 'average_rating', 'review_count']
    });

    const processedProducts = processProductList(products);

    let nextCursor = null;
    if (products.length === limit) {
        nextCursor = products[products.length - 1].created_at.toISOString();
    }

    res.status(200).json({
        success: true,
        data: processedProducts,
        nextCursor
    });
});

// @desc    Autocomplete Search Products
// @route   GET /api/v1/products/search
// @access  Public
exports.searchProducts = asyncHandler(async (req, res, next) => {
    const { q } = req.query;
    const action = 'PRODUCT_SEARCH';
    const mobile = (req.user && req.user.mobile_number) || 'GUEST';

    logger.info(`START Product search request. QUERY: '${q}'. MOBILE: ${mobile}`, { action, mobile });

    if (!q || q.length < 2) {
        logger.info(`SUCCESS Search returned empty (Query too short). MOBILE: ${mobile}`, { action, mobile });
        return res.status(200).json({ success: true, data: [] });
    }

    const formattedQuery = `%${q.trim()}%`;

    const products = await Product.findAll({
        where: {
            [Op.or]: [
                { name: { [Op.iLike]: formattedQuery } },
                { description: { [Op.iLike]: formattedQuery } }
            ],
            is_active: true
        },
        limit: 8,
        include: [
            {
                model: ProductVariant,
                as: 'variants',
                required: false,
                include: [{
                    model: Inventory,
                    required: false,
                    attributes: ['available_quantity']
                }]
            },
            {
                model: ProductImage,
                as: 'images',
                where: { is_primary: true },
                required: false,
                attributes: ['image_url']
            },
            {
                model: Category,
                as: 'category',
                attributes: ['name']
            }
        ]
    });

    logger.info(`SUCCESS Search complete. Found ${products.length} matching products. MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({
        success: true,
        data: products
    });
});


// @desc    Get single product by slug
// @route   GET /api/v1/products/:slug
// @access  Public
exports.getProduct = asyncHandler(async (req, res, next) => {
    const action = 'PRODUCT_VIEW';
    const mobile = (req.user && req.user.mobile_number) || 'GUEST';
    const slug = req.params.slug;

    logger.info(`START Viewing product details. SLUG: ${slug}, MOBILE: ${mobile}`, { action, mobile });

    const product = await Product.findOne({
        where: { slug: slug },
        include: [
            {
                model: ProductVariant,
                as: 'variants',
                include: [{
                    model: Inventory,
                    required: false,
                    attributes: ['available_quantity', 'reserved_quantity']
                }]
            },
            { model: ProductImage, as: 'images', attributes: ['id', 'image_url', 'is_primary', 'display_order'] },
            { model: ProductSpecification, as: 'specifications' },
            { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
            { model: ProductState, as: 'state', attributes: ['state_name', 'is_purchasable', 'is_visible'] },
            {
                model: Review,
                as: 'reviews',
                include: [
                    {
                        model: User,
                        as: 'user',
                        attributes: ['first_name', 'last_name', 'mobile_number']
                    }
                ],
                attributes: ['id', 'rating', 'review_text', 'images', 'created_at']
            }
        ],
        order: [
            [{ model: ProductImage, as: 'images' }, 'display_order', 'ASC'],
            [{ model: Review, as: 'reviews' }, 'created_at', 'DESC']
        ]
    });

    if (!product) {
        logger.error(`FAILED View: Product not found. SLUG: ${slug}, MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    const productJSON = product.toJSON();

    // Calculate dynamic rating and review count
    if (productJSON.reviews && productJSON.reviews.length > 0) {
        productJSON.review_count = productJSON.reviews.length;
        const sum = productJSON.reviews.reduce((acc, curr) => acc + curr.rating, 0);
        productJSON.average_rating = (sum / productJSON.review_count).toFixed(1);

        // Format user name for reviews
        productJSON.reviews = productJSON.reviews.map(r => ({
            ...r,
            user_name: r.user ? (r.user.first_name ? `${r.user.first_name} ${r.user.last_name || ''}`.trim() : 'User') : 'Anonymous'
        }));
    } else {
        productJSON.review_count = 0;
        productJSON.average_rating = 0;
    }

    // Compute total stock from inventory
    let totalStock = 0;
    if (productJSON.variants) {
        productJSON.variants.forEach(v => {
            if (v.Inventories && v.Inventories.length > 0) {
                v.stock = v.Inventories.reduce((acc, inv) => acc + (inv.available_quantity || 0), 0);
                totalStock += v.stock;
            } else {
                v.stock = 0;
            }
        });
    }
    productJSON.totalStock = totalStock;
    productJSON.inStock = totalStock > 0;

    logger.info(`SUCCESS Product details fetched. PRODUCT_ID: ${productJSON.id}, SLUG: ${slug}, STOCK: ${totalStock}, MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({ success: true, data: productJSON });
});


// @desc    Create new product
// @route   POST /api/v1/products
// @access  Private/Admin
exports.createProduct = asyncHandler(async (req, res, next) => {
    const { name, description, category_id, state_id, brand, mrp, variants, images, specifications } = req.body;
    const action = 'ADMIN_PRODUCT_CREATE';
    const mobile = req.user.mobile_number;

    logger.info(`START Admin product creation request. Body: ${JSON.stringify(req.body)}. NAME: ${name}, MOBILE: ${mobile}`, { action, mobile });

    if (!images || images.length === 0) {
        logger.error(`FAILED Product create: No images provided. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('At least one product image is required', 400, 'IMAGE_REQUIRED');
    }

    const t = await sequelize.transaction();

    try {
        const slug = slugify(name, { lower: true, strict: true });
        logger.info(`STEP Generated slug: ${slug}`, { action, mobile });

        const existingProduct = await Product.findOne({ where: { slug } });
        if (existingProduct) {
            logger.error(`FAILED Product create: Slug already exists. SLUG: ${slug}, MOBILE: ${mobile}`, { action, mobile });
            throw new AppError('A product with a similar name already exists. Please use a different name.', 400, 'DUPLICATE_SLUG');
        }

        logger.info(`STEP Creating main product record.`, { action, mobile });
        const product = await Product.create({
            name,
            slug,
            description,
            category_id,
            state_id: state_id || 1,
            brand,
            mrp,
            created_by_id: req.user.id
        }, { transaction: t });
        logger.info(`SUCCESS Main product record created. PRODUCT_ID: ${product.id}`, { action, mobile });

        const brandPrefix = (brand || 'PRD').substring(0, 4).toUpperCase().replace(/[^A-Z0-9]/g, '');
        const slugPart = slug.substring(0, 20).toUpperCase().replace(/-/g, '');

        if (variants && variants.length > 0) {
            logger.info(`STEP Creating ${variants.length} product variants.`, { action, mobile });
            const variantData = variants.map((v, idx) => ({
                product_id: product.id,
                sku: v.sku || `${brandPrefix}-${slugPart}-${String(idx + 1).padStart(2, '0')}`,
                price: v.price,
                compare_at_price: v.compare_at_price || mrp || v.price,
                weight: v.weight,
                barcode: v.barcode
            }));
            const createdVariants = await ProductVariant.bulkCreate(variantData, { transaction: t, returning: true });

            const defaultWarehouse = await Warehouse.findOne();
            if (defaultWarehouse) {
                logger.info(`STEP Initializing inventory in default warehouse.`, { action, mobile });
                const inventoryData = createdVariants.map((cv, idx) => ({
                    variant_id: cv.id,
                    warehouse_id: defaultWarehouse.id,
                    available_quantity: variants[idx].stock || 0,
                    reserved_quantity: 0
                }));
                await Inventory.bulkCreate(inventoryData, { transaction: t });
            }

            for (let i = 0; i < createdVariants.length; i++) {
                if (variants[i].variant_value_ids && variants[i].variant_value_ids.length > 0) {
                    const pvvData = variants[i].variant_value_ids.map(vvId => ({
                        variant_id: createdVariants[i].id,
                        variant_value_id: vvId
                    }));
                    await ProductVariantValue.bulkCreate(pvvData, { transaction: t });
                }
            }
        } else {
            logger.info(`STEP Creating single default variant.`, { action, mobile });
            const defaultSku = `${brandPrefix}-${slugPart}-01`;
            const defaultVariant = await ProductVariant.create({
                product_id: product.id,
                sku: defaultSku,
                price: mrp || 0,
                compare_at_price: mrp || 0
            }, { transaction: t });

            const defaultWarehouse = await Warehouse.findOne();
            if (defaultWarehouse) {
                await Inventory.create({
                    variant_id: defaultVariant.id,
                    warehouse_id: defaultWarehouse.id,
                    available_quantity: 0,
                    reserved_quantity: 0
                }, { transaction: t });
            }
        }

        logger.info(`STEP Processing ${images.length} images.`, { action, mobile });
        const imageData = images.map((img, idx) => ({
            product_id: product.id,
            image_url: img.url,
            is_primary: img.is_primary || idx === 0,
            display_order: img.display_order || idx
        }));
        await ProductImage.bulkCreate(imageData, { transaction: t });

        if (specifications && specifications.length > 0) {
            logger.info(`STEP Adding ${specifications.length} specifications.`, { action, mobile });
            const specData = specifications.map(spec => ({
                product_id: product.id,
                specification_id: spec.specification_id,
                value: spec.value
            }));
            await ProductSpecification.bulkCreate(specData, { transaction: t });
        }

        await t.commit();
        logger.info(`SUCCESS Product creation complete. PRODUCT_ID: ${product.id}`, { action, mobile });
        res.status(201).json({ success: true, data: product });
    } catch (err) {
        await t.rollback();
        logger.error(`FAILED Admin product create: ${err.message}`, { action, mobile });
        throw err;
    }
});


// @desc    Update product by slug
// @route   PUT /api/v1/products/:slug
// @access  Private/Admin
exports.updateProduct = asyncHandler(async (req, res, next) => {
    let product = await Product.findOne({ where: { slug: req.params.slug } });

    if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    // If name changes, regenerate slug
    let newSlug = product.slug;
    if (req.body.name && req.body.name !== product.name) {
        newSlug = slugify(req.body.name, { lower: true, strict: true });
        // Check slug uniqueness (exclude current product)
        const existing = await Product.findOne({ where: { slug: newSlug, id: { [Op.ne]: product.id } } });
        if (existing) {
            throw new AppError('A product with a similar name already exists.', 400, 'DUPLICATE_SLUG');
        }
    }

    product = await product.update({
        name: req.body.name !== undefined ? req.body.name : product.name,
        slug: newSlug,
        description: req.body.description !== undefined ? req.body.description : product.description,
        category_id: req.body.category_id !== undefined ? req.body.category_id : product.category_id,
        state_id: req.body.state_id !== undefined ? req.body.state_id : product.state_id,
        brand: req.body.brand !== undefined ? req.body.brand : product.brand,
        mrp: req.body.mrp !== undefined ? req.body.mrp : product.mrp,
        is_active: req.body.is_active !== undefined ? req.body.is_active : product.is_active
    });

    // Handle Image Updates if 'images' array is provided
    if (req.body.images && Array.isArray(req.body.images)) {
        // Find existing images
        const existingImages = await ProductImage.findAll({ where: { product_id: product.id } });

        // Map images that the frontend sent
        const incomingUrls = req.body.images.map(img => img.url);

        // Determine which images to delete
        const imagesToDelete = existingImages.filter(img => !incomingUrls.includes(img.image_url));
        if (imagesToDelete.length > 0) {
            await ProductImage.destroy({
                where: {
                    id: imagesToDelete.map(img => img.id)
                }
            });
            // Optionally: Delete from S3/Cloudinary using deleteS3Object if implemented
        }

        // Determine which images to add or update
        for (let idx = 0; idx < req.body.images.length; idx++) {
            const imgData = req.body.images[idx];
            const existing = existingImages.find(img => img.image_url === imgData.url);

            if (existing) {
                // Update display order and primary flag
                await existing.update({
                    display_order: imgData.display_order !== undefined ? imgData.display_order : idx,
                    is_primary: imgData.is_primary !== undefined ? imgData.is_primary : (idx === 0)
                });
            } else {
                // Add new image
                await ProductImage.create({
                    product_id: product.id,
                    image_url: imgData.url,
                    display_order: imgData.display_order !== undefined ? imgData.display_order : idx,
                    is_primary: imgData.is_primary !== undefined ? imgData.is_primary : (idx === 0)
                });
            }
        }

        // Also update the thumbnail_url on the Product table for legacy fallback/quick access
        if (req.body.images.length > 0) {
            const primaryImg = req.body.images.find(img => img.is_primary) || req.body.images[0];
            await product.update({ thumbnail_url: primaryImg.url });
        }
    }

    res.status(200).json({ success: true, data: product });
});

// @desc    Deactivate product (soft delete) by slug
// @route   DELETE /api/v1/products/:slug
// @access  Private/Admin
exports.deleteProduct = asyncHandler(async (req, res, next) => {
    const product = await Product.findOne({ where: { slug: req.params.slug } });

    if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    product.is_active = false;
    await product.save();

    res.status(200).json({ success: true, data: product, message: 'Product deactivated successfully' });
});

// @desc    Update stock for a product variant
// @route   PUT /api/v1/products/:slug/stock
// @access  Private/Admin
exports.updateStock = asyncHandler(async (req, res, next) => {
    const { variant_id, available_quantity } = req.body;
    const action = 'ADMIN_STOCK_UPDATE';
    const mobile = req.user.mobile_number;
    const slug = req.params.slug;

    logger.info(`START Admin inventory update. Body: ${JSON.stringify(req.body)}. SLUG: ${slug}, MOBILE: ${mobile}`, { action, mobile });

    if (!variant_id || available_quantity === undefined) {
        logger.error(`FAILED Stock update: Missing fields. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('variant_id and available_quantity are required', 400, 'MISSING_FIELDS');
    }

    logger.info(`STEP Verifying variant associated with product ${slug}.`, { action, mobile });
    const product = await Product.findOne({
        where: { slug: slug },
        include: [{ model: ProductVariant, as: 'variants', where: { id: variant_id }, required: true }]
    });

    if (!product) {
        logger.error(`FAILED Stock update: Variant or Product not found. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Product or variant not found', 404, 'NOT_FOUND');
    }

    const defaultWarehouse = await Warehouse.findOne();
    if (!defaultWarehouse) {
        logger.error(`FAILED Stock update: No warehouse configured. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('No warehouse configured. Please set up a warehouse first.', 400, 'NO_WAREHOUSE');
    }

    logger.info(`STEP Upserting inventory record. VARIANT_ID: ${variant_id}`, { action, mobile });
    const [inventory, created] = await Inventory.findOrCreate({
        where: { variant_id, warehouse_id: defaultWarehouse.id },
        defaults: { available_quantity, reserved_quantity: 0 }
    });

    if (!created) {
        logger.info(`STEP Updating existing inventory from ${inventory.available_quantity} to ${available_quantity}`, { action, mobile });
        inventory.available_quantity = available_quantity;
        await inventory.save();
    }

    logger.info(`SUCCESS Stock updated successfully. NEW_QTY: ${available_quantity}, MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({
        success: true,
        data: {
            variant_id,
            warehouse_id: defaultWarehouse.id,
            available_quantity: inventory.available_quantity
        },
        message: `Stock updated to ${available_quantity}`
    });
});


// @desc    Get variant types for a category (for product create form)
// @route   GET /api/v1/products/variant-types/:categoryId
// @access  Private/Admin
exports.getVariantTypes = asyncHandler(async (req, res, next) => {
    const categoryId = parseInt(req.params.categoryId);

    const categoryVariantTypes = await CategoryVariantType.findAll({
        where: { category_id: categoryId },
        include: [{
            model: VariantType,
            include: [{ model: VariantValue }]
        }]
    });

    // If no category-specific variant types, return all
    if (categoryVariantTypes.length === 0) {
        const allTypes = await VariantType.findAll({
            include: [{ model: VariantValue }]
        });
        return res.status(200).json({ success: true, data: allTypes });
    }

    const variantTypes = categoryVariantTypes.map(cvt => cvt.VariantType);
    res.status(200).json({ success: true, data: variantTypes });
});
