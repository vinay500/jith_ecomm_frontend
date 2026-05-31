const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const { User, Role, UserStatus } = require('../models');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger').createServiceLogger('auth');

// Protect routes - requires a valid 15-min Access Token
exports.protect = asyncHandler(async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        throw new AppError('Not authorized to access this route. Please provide a valid Bearer token.', 401, 'MISSING_TOKEN');
    }

    try {
        // Verify Access Token
        const decoded = jwt.verify(token, process.env.JWT_EXTRACT_SECRET);

        req.user = await User.findByPk(decoded.id, {
            include: [Role, UserStatus]
        });

        if (!req.user) {
            throw new AppError('The user belonging to this token no longer exists.', 401, 'USER_DELETED');
        }

        if (!req.user.UserStatus || req.user.UserStatus.status_name !== 'active') {
            throw new AppError('Your account has been deactivated.', 403, 'ACCOUNT_DISABLED');
        }

        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            throw new AppError('Access token expired. Please use the refresh endpoint.', 401, 'TOKEN_EXPIRED');
        }
        throw new AppError('Invalid access token. Please login again.', 401, 'INVALID_TOKEN');
    }
});

// Grant access to specific roles (Must be used after protect)
// Returns 403 Forbidden as per TRD
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.Role || !roles.includes(req.user.Role.role_name)) {
            throw new AppError(
                `Role (${req.user?.Role?.role_name || 'unknown'}) is not authorized to access this resource.`,
                403,
                'FORBIDDEN'
            );
        }
        next();
    };
};
