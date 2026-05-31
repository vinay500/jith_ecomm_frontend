const express = require('express');
const {
    getCart,
    addToCart,
    removeFromCart,
    clearCart,
    updateCartItemQuantity
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { addToCartSchema } = require('../validators/cartValidators');

const router = express.Router();

// Cart is strictly for the logged-in user
router.use(protect);

router.route('/')
    .get(getCart)
    .post(validateRequest(addToCartSchema), addToCart)
    .delete(clearCart);

const { updateCartItemSchema } = require('../validators/cartValidators');

router.route('/:itemId')
    .put(validateRequest(updateCartItemSchema), updateCartItemQuantity)
    .delete(removeFromCart);

module.exports = router;
