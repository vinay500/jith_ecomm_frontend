const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const asyncHandler = require('../middleware/asyncHandler');
const { User, OTP, sequelize } = require('../models');
const AppError = require('../utils/AppError');
const smsService = require('../services/smsService');

// Generates an access token valid for 15 minutes
const generateAccessToken = (user) => {
    return jwt.sign(
        { id: user.id, role: user.role, email: user.email },
        process.env.JWT_EXTRACT_SECRET,
        { expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m' }
    );
};

// Generates a refresh token valid for 7 days
const generateRefreshToken = (user) => {
    return jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' }
    );
};

// Hashes a generic string with SHA-256 for token storage
const hashTokenString = (token) => {
    return crypto.createHash('sha256').update(token).digest('hex');
};

const sendDualTokenResponse = async (user, statusCode, res) => {
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Hash refresh token for DB storage
    user.refresh_token_hash = hashTokenString(refreshToken);
    user.last_login_at = new Date();
    await user.save();

    const options = {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production'
    };

    res.status(statusCode)
        .cookie('refreshToken', refreshToken, options)
        .json({
            success: true,
            accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                mobile: user.mobile
            }
        });
};

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
    const { name, email, password, mobile } = req.body;

    // Check for existing user (handled by PG unique constraint but good for immediate UX)
    const existing = await User.findOne({ where: { email } });
    if (existing) {
        throw new AppError('Email is already registered', 400);
    }

    const user = await User.create({
        name,
        email,
        password_hash: password, // handled by model beforeSave hook
        mobile
    });

    await sendDualTokenResponse(user, 201, res);
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new AppError('Please provide an email and password', 400);
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
        throw new AppError('Invalid credentials', 401);
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
        throw new AppError('Invalid credentials', 401);
    }

    if (!user.is_active) {
        throw new AppError('Your account has been deactivated', 403);
    }

    await sendDualTokenResponse(user, 200, res);
});

// @desc    Refresh Token
// @route   POST /api/v1/auth/refresh
// @access  Public (Requires Cookie)
exports.refresh = asyncHandler(async (req, res, next) => {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
        throw new AppError('Not authorized, no refresh token', 401);
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findByPk(decoded.id);

        if (!user) {
            throw new AppError('User no longer exists', 401);
        }

        const hashedPassedToken = hashTokenString(refreshToken);

        // Token Rotation: check if the used token matches what's in DB
        // If it doesn't match, either it was already used or invalidated
        if (hashedPassedToken !== user.refresh_token_hash) {
            // Suspicious: Token reuse detected, invalidate all sessions
            user.refresh_token_hash = null;
            await user.save();
            throw new AppError('Refresh token reuse detected. Please login again.', 401);
        }

        // Generate new dual tokens (Rotation)
        await sendDualTokenResponse(user, 200, res);

    } catch (err) {
        throw new AppError('Not authorized, token failed', 401);
    }
});

// @desc    Request OTP
// @route   POST /api/v1/auth/otp/request
// @access  Public
exports.requestOtp = asyncHandler(async (req, res, next) => {
    const { mobile } = req.body;

    if (!mobile) throw new AppError('Mobile number is required', 400);

    const user = await User.findOne({ where: { mobile } });
    if (!user) throw new AppError('No account associated with this number', 404);

    // Invalidate old OTPs for this number/purpose
    await OTP.update(
        { is_used: true },
        { where: { identifier: mobile, purpose: 'login', is_used: false } }
    );

    // Generate strict 6 digit numeric OTP
    const plainOtp = crypto.randomInt(100000, 999999).toString();
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(plainOtp, salt);

    await OTP.create({
        identifier: mobile,
        purpose: 'login',
        hash,
        expires_at: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    });

    // Fire async SMS alert to customer
    smsService.sendOTP(mobile, plainOtp);
    // await smsService.send(mobile, 'otp_template', { otp: plainOtp }); // Real production logic

    res.status(200).json({ success: true, message: 'OTP sent successfully' });
});

// @desc    Verify OTP
// @route   POST /api/v1/auth/otp/verify
// @access  Public
exports.verifyOtp = asyncHandler(async (req, res, next) => {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) throw new AppError('Mobile and OTP required', 400);

    const otpRecord = await OTP.findOne({
        where: { identifier: mobile, purpose: 'login', is_used: false },
        order: [['created_at', 'DESC']]
    });

    if (!otpRecord) throw new AppError('Invalid or expired OTP', 400);

    if (new Date() > new Date(otpRecord.expires_at)) {
        throw new AppError('OTP has expired', 400);
    }

    if (otpRecord.attempt_count >= 3) {
        otpRecord.is_used = true;
        await otpRecord.save();
        throw new AppError('Maximum attempts exceeded. Request a new OTP.', 400);
    }

    const isMatch = await bcrypt.compare(otp.toString(), otpRecord.hash);

    if (!isMatch) {
        otpRecord.attempt_count += 1;
        await otpRecord.save();
        throw new AppError('Invalid OTP', 400);
    }

    // Success
    otpRecord.is_used = true;
    await otpRecord.save();

    const user = await User.findOne({ where: { mobile } });
    await sendDualTokenResponse(user, 200, res);
});

// @desc    Log user out
// @route   GET /api/v1/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
    const user = await User.findByPk(req.user.id);
    if (user) {
        user.refresh_token_hash = null;
        await user.save();
    }

    res.cookie('refreshToken', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });

    res.status(200).json({ success: true, data: {} });
});

exports.getMe = asyncHandler(async (req, res, next) => {
    const user = await User.findByPk(req.user.id, {
        attributes: ['id', 'name', 'email', 'mobile', 'role', 'is_active']
    });
    res.status(200).json({ success: true, data: user });
});

// Removed get/delete users from Auth space. Admin controllers handle admin tasks.
