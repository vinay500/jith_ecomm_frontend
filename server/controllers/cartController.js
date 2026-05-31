const asyncHandler = require('../middleware/asyncHandler');
const { Cart, CartItem, Product, ProductVariant, ProductImage, Inventory, sequelize } = require('../models');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger').createServiceLogger('cart');

// Helper function to get or create a cart for a user
const getOrCreateCart = async (userId) => {
    let cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) {
        cart = await Cart.create({ user_id: userId });
    }
    return cart;
};

// Helper: Get available stock for a variant across all warehouses
const getVariantStock = async (variantId) => {
    const stock = await Inventory.sum('available_quantity', {
        where: { variant_id: variantId }
    });
    return stock || 0;
};

// @desc    Get current user's cart
// @route   GET /api/v1/cart
// @access  Private
exports.getCart = asyncHandler(async (req, res, next) => {
    const cart = await Cart.findOne({
        where: { user_id: req.user.id },
        include: [
            {
                model: CartItem,
                as: 'items',
                include: [
                    {
                        model: ProductVariant,
                        as: 'variant',
                        include: [
                            {
                                model: Product,
                                as: 'product',
                                attributes: ['id', 'name', 'slug', 'is_active', 'state_id']
                            },
                            {
                                model: ProductImage, // Assuming you link images to variants or products
                                as: 'images',
                                required: false,
                                attributes: ['image_url']
                            }
                        ]
                    }
                ]
            }
        ]
    });

    if (!cart || !cart.items || cart.items.length === 0) {
        return res.status(200).json({ success: true, data: { items: [], total: 0 } });
    }

    const formattedItems = await Promise.all(cart.items.map(async item => {
        const variant = item.variant;
        const product = variant.product;
        const stock = await getVariantStock(variant.id);

        // TRD logic: the live price from Variant is used for display and totals
        return {
            id: item.id,
            variant_id: variant.id,
            product_id: product.id,
            sku: variant.sku,
            name: product.name,
            slug: product.slug,
            image: variant.images && variant.images.length > 0 ? variant.images[0].image_url : null,
            quantity: item.quantity,
            price_snapshot: item.price_snapshot,
            live_price: variant.price,
            stock: stock,
            is_active: product.is_active,
            has_stock_issue: item.quantity > stock,
            price_changed: parseFloat(item.price_snapshot) !== parseFloat(variant.price)
        };
    }));

    const liveTotal = formattedItems.reduce((acc, item) => acc + (parseFloat(item.live_price) * item.quantity), 0);

    res.status(200).json({
        success: true,
        data: {
            items: formattedItems,
            total: liveTotal
        }
    });
});

// @desc    Add item to cart
// @route   POST /api/v1/cart
// @access  Private
exports.addToCart = asyncHandler(async (req, res, next) => {
    const { variant_id, quantity } = req.body;
    const action = 'ADD_TO_CART';
    const mobile = req.user.mobile_number;

    logger.info(`START Add to cart request. Body: ${JSON.stringify(req.body)}. MOBILE: ${mobile}, VARIANT_ID: ${variant_id}`, { action, mobile });

    if (!variant_id || !quantity || quantity < 1) {
        logger.error(`FAILED Add to cart: Invalid input. VARIANT_ID: ${variant_id}, QUANTITY: ${quantity}`, { action, mobile });
        throw new AppError('Variant ID and valid quantity required', 400, 'INVALID_INPUT');
    }

    logger.info(`STEP Fetching product variant details. VARIANT_ID: ${variant_id}`, { action, mobile });
    const variant = await ProductVariant.findByPk(variant_id, {
        include: [{ model: Product, as: 'product' }]
    });

    if (!variant || !variant.product || !variant.product.is_active) {
        logger.error(`FAILED Add to cart: Product variant not found or inactive. VARIANT_ID: ${variant_id}`, { action, mobile });
        throw new AppError('Product variant not found or inactive', 404, 'PRODUCT_UNAVAILABLE');
    }

    logger.info(`STEP Checking available stock for variant. VARIANT_ID: ${variant_id}`, { action, mobile });
    const availableStock = await getVariantStock(variant_id);

    if (availableStock < quantity) {
        logger.error(`FAILED Add to cart: Insufficient stock. VARIANT_ID: ${variant_id}, REQUESTED: ${quantity}, AVAILABLE: ${availableStock}`, { action, mobile });
        throw new AppError('Not enough stock available', 400, 'INSUFFICIENT_STOCK');
    }

    logger.info(`STEP Getting or creating cart for user. USER_ID: ${req.user.id}`, { action, mobile });
    const cart = await getOrCreateCart(req.user.id);

    logger.info(`STEP Checking if variant already exists in cart. CART_ID: ${cart.id}, VARIANT_ID: ${variant_id}`, { action, mobile });
    let cartItem = await CartItem.findOne({
        where: { cart_id: cart.id, variant_id: variant_id }
    });

    if (cartItem) {
        logger.info(`STEP Variant exists. Updating quantity. CURRENT_QTY: ${cartItem.quantity}`, { action, mobile });
        const newQuantity = cartItem.quantity + quantity;
        if (availableStock < newQuantity) {
            logger.error(`FAILED Add to cart: Stock limit reached on update. VARIANT_ID: ${variant_id}, NEW_QTY: ${newQuantity}, AVAILABLE: ${availableStock}`, { action, mobile });
            throw new AppError('Remaining stock constraint reached', 400, 'INSUFFICIENT_STOCK');
        }
        cartItem.quantity = newQuantity;
        cartItem.price_snapshot = variant.price;
        await cartItem.save();
        logger.info(`SUCCESS Cart item updated. NEW_QTY: ${newQuantity}`, { action, mobile });
    } else {
        logger.info(`STEP Creating new cart item record.`, { action, mobile });
        await CartItem.create({
            cart_id: cart.id,
            variant_id: variant_id,
            quantity,
            price_snapshot: variant.price
        });
        logger.info(`SUCCESS New item added to cart. VARIANT_ID: ${variant_id}, QTY: ${quantity}`, { action, mobile });
    }

    res.status(200).json({ success: true, message: 'Item added to cart' });
});


// @desc    Remove item from cart
// @route   DELETE /api/v1/cart/:itemId
// @access  Private
exports.removeFromCart = asyncHandler(async (req, res, next) => {
    const action = 'REMOVE_FROM_CART';
    const mobile = req.user.mobile_number;
    const itemId = req.params.itemId;

    logger.info(`START Remove from cart request. ITEM_ID: ${itemId}, MOBILE: ${mobile}`, { action, mobile });

    logger.info(`STEP Fetching user's cart. USER_ID: ${req.user.id}`, { action, mobile });
    const cart = await Cart.findOne({ where: { user_id: req.user.id } });

    if (!cart) {
        logger.error(`FAILED Remove from cart: Cart not found. USER_ID: ${req.user.id}`, { action, mobile });
        throw new AppError('Cart not found', 404, 'CART_NOT_FOUND');
    }

    logger.info(`STEP Searching for cart item to delete. ITEM_ID: ${itemId}, CART_ID: ${cart.id}`, { action, mobile });
    const cartItem = await CartItem.findOne({
        where: { id: itemId, cart_id: cart.id }
    });

    if (!cartItem) {
        logger.error(`FAILED Remove from cart: Item not found in cart. ITEM_ID: ${itemId}`, { action, mobile });
        throw new AppError('Cart item not found', 404, 'ITEM_NOT_FOUND');
    }

    await cartItem.destroy();

    logger.info(`SUCCESS Item removed from cart. ITEM_ID: ${itemId}, MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({ success: true, message: 'Item removed from cart' });
});


// @desc    Clear entire cart
// @route   DELETE /api/v1/cart
// @access  Private
exports.clearCart = asyncHandler(async (req, res, next) => {
    const action = 'CLEAR_CART';
    const mobile = req.user.mobile_number;

    logger.info(`START Clear cart request. MOBILE: ${mobile}`, { action, mobile });

    const cart = await Cart.findOne({ where: { user_id: req.user.id } });
    if (cart) {
        logger.info(`STEP Found cart. Deleting all items. CART_ID: ${cart.id}`, { action, mobile });
        await CartItem.destroy({ where: { cart_id: cart.id } });
        logger.info(`SUCCESS Cart items cleared. CART_ID: ${cart.id}`, { action, mobile });
    } else {
        logger.info(`SUCCESS No cart found to clear. USER_ID: ${req.user.id}`, { action, mobile });
    }

    res.status(200).json({ success: true, message: 'Cart cleared' });
});


// @desc    Update item quantity in cart
// @route   PUT /api/v1/cart/:itemId
// @access  Private
exports.updateCartItemQuantity = asyncHandler(async (req, res, next) => {
    const { quantity } = req.body;
    const action = 'UPDATE_CART_QTY';
    const mobile = req.user.mobile_number;
    const itemId = req.params.itemId;

    logger.info(`START Update cart quantity request. Body: ${JSON.stringify(req.body)}. ITEM_ID: ${itemId}, MOBILE: ${mobile}`, { action, mobile });

    if (!quantity || quantity < 1) {
        logger.error(`FAILED Update cart quantity: Invalid input. QUANTITY: ${quantity}`, { action, mobile });
        throw new AppError('Valid quantity required', 400, 'INVALID_INPUT');
    }

    logger.info(`STEP Fetching user's cart. USER_ID: ${req.user.id}`, { action, mobile });
    const cart = await Cart.findOne({ where: { user_id: req.user.id } });
    if (!cart) {
        logger.error(`FAILED Update cart quantity: Cart not found. USER_ID: ${req.user.id}`, { action, mobile });
        throw new AppError('Cart not found', 404, 'CART_NOT_FOUND');
    }

    logger.info(`STEP Fetching cart item record. ITEM_ID: ${itemId}`, { action, mobile });
    const cartItem = await CartItem.findOne({
        where: { id: itemId, cart_id: cart.id }
    });

    if (!cartItem) {
        logger.error(`FAILED Update cart quantity: Item not found. ITEM_ID: ${itemId}`, { action, mobile });
        throw new AppError('Cart item not found', 404, 'ITEM_NOT_FOUND');
    }

    logger.info(`STEP Checking available stock for variant. VARIANT_ID: ${cartItem.variant_id}`, { action, mobile });
    const availableStock = await getVariantStock(cartItem.variant_id);

    if (availableStock < quantity) {
        logger.error(`FAILED Update cart quantity: Insufficient stock. VARIANT_ID: ${cartItem.variant_id}, REQUESTED: ${quantity}, AVAILABLE: ${availableStock}`, { action, mobile });
        throw new AppError('Not enough stock available', 400, 'INSUFFICIENT_STOCK');
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    logger.info(`SUCCESS Cart item quantity updated. ITEM_ID: ${itemId}, NEW_QTY: ${quantity}`, { action, mobile });
    res.status(200).json({ success: true, message: 'Cart item quantity updated' });
});

