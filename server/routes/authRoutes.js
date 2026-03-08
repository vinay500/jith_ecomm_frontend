const express = require('express');
const {
    register,
    login,
    logout,
    getMe
} = require('../controllers/authController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateUserProfile);

// Admin routes
router.route('/users')
    .get(protect, authorize('admin'), getUsers);
router.route('/users/:id')
    .delete(protect, authorize('admin'), deleteUser);

module.exports = router;
