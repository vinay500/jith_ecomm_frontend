const express = require('express');
const {
    logout,
    refresh,
    requestOtp,
    verifyOtp,
    getMe,
    addAddress,
    getAddresses,
    getUsers,
    updateUser
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { otpLimiter } = require('../middleware/rateLimiter');

const validateRequest = require('../middleware/validateRequest');
const { otpRequestSchema, otpVerifySchema } = require('../validators/authValidators');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication and Token Management
 */

/**
 * @swagger
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresh Dual Tokens
 *     description: Request new access and refresh tokens using existing httponly cookie refresh token.
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Successfully refreshed tokens
 *       401:
 *         description: Unauthorized or token expired
 */
// Refresh dual token logic
router.post('/refresh', refresh);

/**
 * @swagger
 * /api/v1/auth/otp/request:
 *   post:
 *     summary: Request Mobile OTP
 *     description: Request a 6-digit OTP for unified Registration/Login via mobile number.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - mobile
 *             properties:
 *               mobile:
 *                 type: string
 *                 example: '9876543210'
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       400:
 *         description: Invalid mobile number
 */
// OTP specific routing (Merge of Login & Signup)
router.post('/otp/request', otpLimiter, validateRequest(otpRequestSchema), requestOtp);

/**
 * @swagger
 * /api/v1/auth/otp/verify:
 *   post:
 *     summary: Verify Mobile OTP
 *     description: Verify the OTP and receive access and refresh tokens.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - mobile
 *               - otp
 *             properties:
 *               mobile:
 *                 type: string
 *                 example: '9876543210'
 *               otp:
 *                 type: string
 *                 example: '123456'
 *     responses:
 *       200:
 *         description: OTP verified successfully, Dual tokens provided
 *       400:
 *         description: Invalid OTP
 */
router.post('/otp/verify', validateRequest(otpVerifySchema), verifyOtp);

/**
 * @swagger
 * /api/v1/auth/logout:
 *   get:
 *     summary: Logout
 *     description: Clear the refresh token httponly cookie.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 */
// Logout and protected profile fetching
router.get('/logout', protect, logout);

/**
 * @swagger
 * /api/v1/auth/me:
 *   get:
 *     summary: Get Current User Profile
 *     description: Retrieve the authenticated user details
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 */
router.get('/me', protect, getMe);

router.route('/addresses')
    .get(protect, getAddresses)
    .post(protect, addAddress);

router.route('/users')
    .get(protect, authorize('admin'), getUsers);

router.route('/users/:id')
    .put(protect, authorize('admin'), updateUser);

module.exports = router;
