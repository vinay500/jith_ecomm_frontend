const express = require('express');
const {
    register,
    login,
    logout,
    refresh,
    requestOtp,
    verifyOtp,
    getMe
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter, otpLimiter } = require('../middleware/rateLimiter');

const validateRequest = require('../middleware/validateRequest');
const { registerSchema, loginSchema, otpRequestSchema, otpVerifySchema } = require('../validators/authValidators');

const router = express.Router();

// Apply auth rate limiter to login and register routes
router.post('/register', authLimiter, validateRequest(registerSchema), register);
router.post('/login', authLimiter, validateRequest(loginSchema), login);

// Refresh dual token logic
router.post('/refresh', refresh);

// OTP specific rate limiting
router.post('/otp/request', otpLimiter, validateRequest(otpRequestSchema), requestOtp);
router.post('/otp/verify', validateRequest(otpVerifySchema), verifyOtp);

// Logout and protected profile fetching
router.get('/logout', protect, logout);
router.get('/me', protect, getMe);

module.exports = router;
