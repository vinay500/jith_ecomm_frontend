const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;
    error.statusCode = err.statusCode;
    error.errorCode = err.errorCode;

    // Log the actual error stack for debugging
    logger.error(`[${req.correlationId || 'NO-CORRELATION'}] Error: ${err.message}\nStack: ${err.stack}`);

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

    // In production, mask 500 programming errors for security
    const message = process.env.NODE_ENV === 'production' && !isOperational && statusCode === 500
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
