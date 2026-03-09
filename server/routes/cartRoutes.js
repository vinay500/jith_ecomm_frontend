const express = require('express');
const {
    getCart,
    addToCart,
    removeFromCart,
    clearCart
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Cart is strictly for the logged-in user
router.use(protect);

router.route('/')
    .get(getCart)
    .post(addToCart)
    .delete(clearCart);

router.route('/:itemId')
    .delete(removeFromCart);

module.exports = router;
