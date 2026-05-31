const rateLimit = require('express-rate-limit');

// Authentication endpoints limit: max 10 attempts per IP per 15 minutes
exports.authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    skip: (req, res) => process.env.USE_RATE_LIMIT === 'false',
    message: {
        success: false,
        errorCode: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many authentication attempts from this IP, please try again after 15 minutes'
    }
});

// OTP request limit: max 3 attempts per mobile number per hour
exports.otpLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 3,
    skip: (req, res) => process.env.USE_RATE_LIMIT === 'false',
    keyGenerator: (req) => {
        // Fallback to IP if mobile isn't in body (though validation should catch it)
        // Avoiding direct req.ip without ipKeyGenerator to satisfy express-rate-limit's IPv6 security checks
        return req.body.mobile || req.socket.remoteAddress || 'unknown';
    },
    message: {
        success: false,
        errorCode: 'OTP_LIMIT_EXCEEDED',
        message: 'Maximum OTP requests exceeded for this number, please try again after an hour'
    }
});
