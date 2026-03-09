const asyncHandler = require('../middleware/asyncHandler');
const { Cart, CartItem, Product, ProductImage } = require('../models');
const AppError = require('../utils/AppError');

// Helper function to get or create a cart for a user
const getOrCreateCart = async (userId) => {
    let cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) {
        cart = await Cart.create({ user_id: userId });
    }
    return cart;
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
                        model: Product,
                        attributes: ['id', 'name', 'selling_price', 'stock', 'is_active', 'slug'],
                        include: [
                            {
                                model: ProductImage,
                                as: 'images',
                                where: { is_primary: true },
                                required: false,
                                attributes: ['url']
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

    // Format the response explicitly merging live product data and calculating standard totals
    const formattedItems = cart.items.map(item => {
        const product = item.Product;
        // As per TRD, the live price from `Product` is used for display and totals, snapshot is historical reference.
        return {
            id: item.id,
            product_id: product.id,
            name: product.name,
            slug: product.slug,
            image: product.images && product.images.length > 0 ? product.images[0].url : null,
            quantity: item.quantity,
            price_snapshot: item.price_snapshot,
            live_price: product.selling_price,
            stock: product.stock,
            is_active: product.is_active,
            has_stock_issue: item.quantity > product.stock,
            price_changed: parseFloat(item.price_snapshot) !== parseFloat(product.selling_price)
        };
    });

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
    const { productId, quantity } = req.body;

    if (!productId || !quantity || quantity < 1) {
        throw new AppError('Product ID and valid quantity required', 400, 'INVALID_INPUT');
    }

    const product = await Product.findByPk(productId);
    if (!product || !product.is_active) {
        throw new AppError('Product not found or inactive', 404, 'PRODUCT_UNAVAILABLE');
    }

    if (product.stock < quantity) {
        throw new AppError('Not enough stock available', 400, 'INSUFFICIENT_STOCK');
    }

    const cart = await getOrCreateCart(req.user.id);

    // Check if item already exists in cart
    let cartItem = await CartItem.findOne({
        where: { cart_id: cart.id, product_id: productId }
    });

    if (cartItem) {
        // Update existing item
        const newQuantity = cartItem.quantity + quantity;
        if (product.stock < newQuantity) {
            throw new AppError('Remaining stock constraint reached', 400, 'INSUFFICIENT_STOCK');
        }
        cartItem.quantity = newQuantity;
        cartItem.price_snapshot = product.selling_price; // update to latest on change
        await cartItem.save();
    } else {
        // Create new cart item
        await CartItem.create({
            cart_id: cart.id,
            product_id: productId,
            quantity,
            price_snapshot: product.selling_price
        });
    }

    res.status(200).json({ success: true, message: 'Item added to cart' });
});

// @desc    Remove item from cart
// @route   DELETE /api/v1/cart/:itemId
// @access  Private
exports.removeFromCart = asyncHandler(async (req, res, next) => {
    const cart = await Cart.findOne({ where: { user_id: req.user.id } });

    if (!cart) {
        throw new AppError('Cart not found', 404, 'CART_NOT_FOUND');
    }

    const cartItem = await CartItem.findOne({
        where: { id: req.params.itemId, cart_id: cart.id }
    });

    if (!cartItem) {
        throw new AppError('Cart item not found', 404, 'ITEM_NOT_FOUND');
    }

    await cartItem.destroy();

    res.status(200).json({ success: true, message: 'Item removed from cart' });
});

// @desc    Clear entire cart
// @route   DELETE /api/v1/cart
// @access  Private
exports.clearCart = asyncHandler(async (req, res, next) => {
    const cart = await Cart.findOne({ where: { user_id: req.user.id } });
    if (cart) {
        await CartItem.destroy({ where: { cart_id: cart.id } });
    }

    res.status(200).json({ success: true, message: 'Cart cleared' });
});
