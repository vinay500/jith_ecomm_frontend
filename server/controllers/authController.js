const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const asyncHandler = require('../middleware/asyncHandler');
const { User, Role, UserStatus, OTP, OtpPurpose, sequelize } = require('../models');
const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const smsService = require('../services/smsService');
const logger = require('../utils/logger').createServiceLogger('auth');

const generateAccessToken = (user, roleName) => {
    return jwt.sign(
        { id: user.id, role: roleName, mobile: user.mobile_number },
        process.env.JWT_EXTRACT_SECRET,
        { expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m' }
    );
};

const generateRefreshToken = (user) => {
    return jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' }
    );
};

const hashTokenString = (token) => {
    return crypto.createHash('sha256').update(token).digest('hex');
};

const sendDualTokenResponse = async (user, statusCode, res) => {
    const role = await Role.findByPk(user.role_id);
    const roleName = role ? role.role_name : 'customer';

    const accessToken = generateAccessToken(user, roleName);
    const refreshToken = generateRefreshToken(user);

    user.last_login_at = new Date();
    await user.save();

    // Since refresh_token_hash was removed from User in the new schema, 
    // ideally it should be cached in Redis. For now we will rely on JWT signature verification.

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
                mobile: user.mobile_number,
                role: roleName,
            }
        });
};

// @desc    Refresh Token
// @route   POST /api/v1/auth/refresh
// @access  Public (Requires Cookie)
exports.refresh = asyncHandler(async (req, res, next) => {
    const { refreshToken } = req.cookies;
    const action = 'TOKEN_REFRESH';
    const mobile = 'N/A'; // Mobile not immediately available in cookies

    logger.info(`START Token refresh process.`, { action, mobile });

    if (!refreshToken) {
        logger.error(`FAILED Token refresh: No refresh token cookie provided`, { action, mobile });
        throw new AppError('Not authorized, no refresh token', 401);
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findByPk(decoded.id);

        if (!user) {
            logger.error(`FAILED Token refresh: User with ID ${decoded.id} no longer exists`, { action, mobile });
            throw new AppError('User no longer exists', 401);
        }

        const userMobile = user.mobile_number;
        logger.info(`SUCCESS User found for token refresh. USER_ID: ${user.id}, MOBILE: ${userMobile}`, { action, mobile: userMobile });

        // Generate new dual tokens
        await sendDualTokenResponse(user, 200, res);
        logger.info(`SUCCESS Tokens refreshed and sent to client. MOBILE: ${userMobile}`, { action, mobile: userMobile });

    } catch (err) {
        logger.error(`FAILED Token refresh. ERROR: ${err.message}`, { action, mobile });
        throw new AppError('Not authorized, token failed', 401);
    }
});


const getOrCreatePurpose = async (purposeName) => {
    let purpose = await OtpPurpose.findOne({ where: { name: purposeName } });
    if (!purpose) {
        purpose = await OtpPurpose.create({ name: purposeName });
    }
    return purpose;
};

// @desc    Request OTP (Unified flow)
// @route   POST /api/v1/auth/otp/request
// @access  Public
exports.requestOtp = asyncHandler(async (req, res, next) => {
    const { mobile } = req.body;
    const action = 'OTP_REQUEST';

    logger.info(`START OTP request initiated. Body: ${JSON.stringify(req.body)}. MOBILE: ${mobile || 'MISSING'}`, { action, mobile });

    if (!mobile) {
        logger.error(`FAILED OTP request: Mobile number is missing.`, { action, mobile });
        throw new AppError('Mobile number is required', 400);
    }

    logger.info(`STEP Looking up OTP purpose 'login'. MOBILE: ${mobile}`, { action, mobile });
    const purpose = await getOrCreatePurpose('login');

    logger.info(`STEP Checking for existing, unverified OTP. MOBILE: ${mobile}`, { action, mobile });
    const existingOtp = await OTP.findOne({
        where: {
            mobile_number: mobile,
            purpose_id: purpose.id,
            verified: false,
            status: 'pending',
            expires_at: { [Op.gt]: new Date() }
        },
        order: [['created_at', 'DESC']]
    });

    let plainOtp;
    if (existingOtp && existingOtp.otp_text) {
        plainOtp = existingOtp.otp_text;
        logger.info(`SUCCESS Reusing existing valid OTP. MOBILE: ${mobile}`, { action, mobile });
    } else {
        logger.info(`STEP Generating new 6-digit OTP. MOBILE: ${mobile}`, { action, mobile });
        plainOtp = crypto.randomInt(100000, 999999).toString();
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(plainOtp, salt);

        logger.info(`STEP Invalidating old OTPs. MOBILE: ${mobile}`, { action, mobile });
        await OTP.update(
            { status: 'superseded' },
            { where: { mobile_number: mobile, purpose_id: purpose.id, verified: false } }
        );

        logger.info(`STEP Ensuring user exists in database. MOBILE: ${mobile}`, { action, mobile });
        let user = await User.findOne({ where: { mobile_number: mobile } });
        if (!user) {
            logger.info(`STEP User not found, creating new account. MOBILE: ${mobile}`, { action, mobile });
            let role = await Role.findOne({ where: { role_name: 'customer' } });
            if (!role) role = await Role.create({ role_name: 'customer' });
            let status = await UserStatus.findOne({ where: { status_name: 'active' } });
            if (!status) status = await UserStatus.create({ status_name: 'active' });

            user = await User.create({
                mobile_number: mobile,
                role_id: role.id,
                status_id: status.id
            });
            logger.info(`SUCCESS New user created. USER_ID: ${user.id}, MOBILE: ${mobile}`, { action, mobile });
        }

        logger.info(`STEP Storing new OTP in database. MOBILE: ${mobile}`, { action, mobile });
        await OTP.create({
            mobile_number: mobile,
            otp_code: hash,
            otp_text: plainOtp,
            purpose_id: purpose.id,
            expires_at: new Date(Date.now() + 10 * 60 * 1000)
        });
        logger.info(`SUCCESS New OTP generated and stored. MOBILE: ${mobile}`, { action, mobile });
    }

    const isProduction = process.env.NODE_ENV === 'production';

    if (isProduction) {
        logger.info(`STEP Sending OTP via SMS service in production. MOBILE: ${mobile}`, { action, mobile });
        smsService.sendOTP(mobile, plainOtp);
        logger.info(`SUCCESS SMS request handed over to service. MOBILE: ${mobile}`, { action, mobile });
        res.status(200).json({ success: true, message: 'OTP sent successfully via SMS' });
    } else {
        logger.info(`SUCCESS Test environment: OTP generated. MOBILE: ${mobile}, OTP: ${plainOtp}`, { action, mobile });
        res.status(200).json({ success: true, message: 'OTP processed successfully', otp: plainOtp });
    }
});


// @desc    Verify OTP (Unified Sign-in/Sign-up)
// @route   POST /api/v1/auth/otp/verify
// @access  Public
exports.verifyOtp = asyncHandler(async (req, res, next) => {
    const { mobile, otp } = req.body;
    const action = 'OTP_VERIFY';

    logger.info(`START OTP verification process. Body: ${JSON.stringify(req.body)}. MOBILE: ${mobile || 'MISSING'}`, { action, mobile });

    if (!mobile || !otp) {
        logger.error(`FAILED OTP verification: Mobile or OTP missing in request.`, { action, mobile });
        throw new AppError('Mobile and OTP required', 400);
    }

    logger.info(`STEP Fetching purpose 'login'. MOBILE: ${mobile}`, { action, mobile });
    const purpose = await getOrCreatePurpose('login');

    logger.info(`STEP Fetching most recent unverified OTP record. MOBILE: ${mobile}`, { action, mobile });
    const otpRecord = await OTP.findOne({
        where: { mobile_number: mobile, purpose_id: purpose.id, verified: false },
        order: [['created_at', 'DESC']]
    });

    if (!otpRecord) {
        logger.error(`FAILED OTP verification: No unverified OTP record found. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Invalid or expired OTP', 400);
    }

    logger.info(`STEP Checking OTP expiry. MOBILE: ${mobile}`, { action, mobile });
    if (new Date() > new Date(otpRecord.expires_at)) {
        logger.error(`FAILED OTP verification: OTP has expired. MOBILE: ${mobile}, EXPIRES_AT: ${otpRecord.expires_at}`, { action, mobile });
        throw new AppError('OTP has expired', 400);
    }

    logger.info(`STEP Checking attempt count. MOBILE: ${mobile}, CURRENT_ATTEMPTS: ${otpRecord.attempts}`, { action, mobile });
    if (otpRecord.attempts >= otpRecord.max_attempts) {
        logger.error(`FAILED OTP verification: Maximum attempts exceeded. MOBILE: ${mobile}, ATTEMPTS: ${otpRecord.attempts}`, { action, mobile });
        throw new AppError('Maximum attempts exceeded. Request a new OTP.', 400);
    }

    logger.info(`STEP Comparing OTP hashes. MOBILE: ${mobile}`, { action, mobile });
    const isMatch = await bcrypt.compare(otp.toString(), otpRecord.otp_code);

    if (!isMatch) {
        otpRecord.attempts += 1;
        if (otpRecord.attempts >= otpRecord.max_attempts) {
            otpRecord.status = 'expired';
        }
        await otpRecord.save();
        logger.error(`FAILED OTP verification: Incorrect OTP. MOBILE: ${mobile}, ATTEMPT: ${otpRecord.attempts}/${otpRecord.max_attempts}`, { action, mobile });

        if (otpRecord.attempts >= otpRecord.max_attempts) {
            throw new AppError('Maximum attempts exceeded. Request a new OTP.', 400);
        }
        throw new AppError('Invalid OTP', 400);
    }

    // Success
    logger.info(`SUCCESS OTP matched successfully. MOBILE: ${mobile}`, { action, mobile });
    otpRecord.verified = true;
    otpRecord.status = 'verified';
    await otpRecord.save();

    logger.info(`STEP Fetching user profile. MOBILE: ${mobile}`, { action, mobile });
    const user = await User.findOne({ 
        where: { mobile_number: mobile },
        include: [{ model: UserStatus }]
    });

    if (user && user.UserStatus && user.UserStatus.status_name === 'suspended') {
        logger.error(`FAILED OTP verification: User is suspended. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('User Suspended, Please Contact Support', 403);
    } else if (user && user.UserStatus && user.UserStatus.status_name !== 'active') {
        logger.error(`FAILED OTP verification: User is not active. MOBILE: ${mobile}`, { action, mobile });
        throw new AppError('Your account has been deactivated.', 403);
    }

    logger.info(`SUCCESS OTP verification complete. MOBILE: ${mobile}, USER_ID: ${user.id}. Logging user in.`, { action, mobile });
    await sendDualTokenResponse(user, 200, res);
});


// @desc    Log user out
// @route   GET /api/v1/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
    const action = 'LOGOUT';
    const mobile = req.user ? req.user.mobile_number : 'UNKNOWN';
    const userId = req.user ? req.user.id : 'UNKNOWN';

    logger.info(`START Logout request. USER_ID: ${userId}, MOBILE: ${mobile}`, { action, mobile });
    
    res.cookie('refreshToken', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });

    logger.info(`SUCCESS User logged out successfully. MOBILE: ${mobile}`, { action, mobile });
    res.status(200).json({ success: true, data: {} });
});


// @desc    Get Me
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
    const user = await User.findByPk(req.user.id, {
        attributes: ['id', 'mobile_number', 'role_id', 'status_id']
    });
    res.status(200).json({ success: true, data: user });
});

// @desc    Add Address
// @route   POST /api/v1/auth/addresses
// @access  Private
exports.addAddress = asyncHandler(async (req, res, next) => {
    const { fullName, phone, pincode, city, state, addressLine1, addressLine2, landmark, type, isDefault } = req.body;

    // De-activate old default if new is default
    if (isDefault) {
        const { Address } = require('../models');
        await Address.update({ is_default: false }, { where: { user_id: req.user.id, is_default: true } });
    }

    const { AddressType, Address } = require('../models');
    let addressType = await AddressType.findOne({ where: { name: type || 'home' } });
    if (!addressType) addressType = await AddressType.create({ name: type || 'home' });

    const validName = fullName || req.user.name || 'Customer';

    const newAddress = await Address.create({
        user_id: req.user.id,
        address_type_id: addressType.id,
        name: validName,
        phone: phone || req.user.mobile_number || 'N/A',
        address_line1: addressLine1,
        address_line2: addressLine2 || null,
        landmark: landmark || null,
        city,
        state,
        pincode: pincode,
        country: 'India',
        is_default: isDefault || false
    });

    res.status(201).json({ success: true, data: newAddress });
});

// @desc    Get Addresses
// @route   GET /api/v1/auth/addresses
// @access  Private
exports.getAddresses = asyncHandler(async (req, res, next) => {
    const { Address, AddressType } = require('../models');
    const addresses = await Address.findAll({
        where: { user_id: req.user.id },
        include: [{ model: AddressType, as: 'type' }]
    });

    res.status(200).json({ success: true, data: addresses });
});

// @desc    Get all users
// @route   GET /api/v1/auth/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
    const users = await User.findAll({
        attributes: ['id', 'mobile_number', 'role_id', 'status_id', 'created_at'],
        include: [
            { model: Role, attributes: ['role_name'] },
            { model: UserStatus, attributes: ['status_name'] }
        ],
        order: [['created_at', 'DESC']]
    });

    res.status(200).json({ success: true, count: users.length, data: users });
});

// @desc    Update user (Admin)
// @route   PUT /api/v1/auth/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {
    const { role_name, status_name } = req.body;
    const user = await User.findByPk(req.params.id);

    if (!user) {
        throw new AppError('User not found', 404);
    }

    if (role_name) {
        const role = await Role.findOne({ where: { role_name } });
        if (role) user.role_id = role.id;
    }

    if (status_name) {
        const status = await UserStatus.findOne({ where: { status_name } });
        if (status) user.status_id = status.id;
    }

    await user.save();

    res.status(200).json({ success: true, data: user });
});

module.exports = {
    refresh: exports.refresh,
    requestOtp: exports.requestOtp,
    verifyOtp: exports.verifyOtp,
    logout: exports.logout,
    getMe: exports.getMe,
    addAddress: exports.addAddress,
    getAddresses: exports.getAddresses,
    getUsers: exports.getUsers,
    updateUser: exports.updateUser
};
