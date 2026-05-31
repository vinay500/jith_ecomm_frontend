const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;
    error.statusCode = err.statusCode;
    error.errorCode = err.errorCode;

    const action = 'SYSTEM_ERROR';
    const mobile = (req.user && req.user.mobile_number) || (req.body && req.body.mobile) || 'ANONYMOUS';

    // Log the actual error stack for debugging in the new format
    logger.error(`UNHANDLED ERROR: ${err.message}. PATH: ${req.path}. STACK: ${err.stack}`, { action, mobile });

    // Sequelize Validation Error
    if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
        const message = err.errors.map(e => e.message).join(', ');
        error = new AppError(message, 400, 'VALIDATION_ERROR');
    }

    // Sequelize Database Error
    if (err.name === 'SequelizeDatabaseError') {
        error = new AppError('Database operation failed', 500, 'DATABASE_ERROR');
    }

    // JWT Errors
    if (err.name === 'JsonWebTokenError') {
        error = new AppError('Invalid token. Please log in again!', 401, 'INVALID_TOKEN');
    }

    if (err.name === 'TokenExpiredError') {
        error = new AppError('Your token has expired! Please log in again.', 401, 'TOKEN_EXPIRED');
    }

    const statusCode = error.statusCode || 500;
    const isOperational = error.isOperational || false;
    const errorCode = error.errorCode || 'INTERNAL_ERROR';

    // Mask 500 programming errors for security across all environments
    const message = (!isOperational && statusCode === 500)
        ? 'Internal server error'
        : error.message || 'Server Error';

    res.status(statusCode).json({
        success: false,
        errorCode,
        message,
        correlationId: req.correlationId || null
    });
};

module.exports = errorHandler;
