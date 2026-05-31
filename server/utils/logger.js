const winston = require('winston');
const path = require('path');
const fs = require('fs');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Custom format for plain text logs
const plainTextFormat = winston.format.printf(({ timestamp, level, service, action, mobile, message, stack }) => {
    const actionPart = action || 'SYSTEM';
    const mobilePart = mobile || 'ANONYMOUS';
    const msg = stack || message;
    
    // Format: YYYY-MM-DD HH:mm:ss,SSS LEVEL service [action | mobile] message
    return `${timestamp} ${level.toUpperCase()} ${service} [${actionPart} | ${mobilePart}] ${msg}`;
});

const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss,SSS' }),
    winston.format.simple(),
    plainTextFormat
);

/**
 * Creates a dedicated logger for a specific service.
 * Logs to server/logs/[serviceName].log and keeps up to 10 backups (20mb each).
 * @param {string} serviceName - Name of the service (e.g., 'auth', 'cart', 'delivery')
 * @returns {winston.Logger}
 */
const createServiceLogger = (serviceName) => {
    return winston.createLogger({
        level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
        format: logFormat,
        defaultMeta: { service: serviceName },
        transports: [
            new winston.transports.File({
                filename: path.join(logsDir, `${serviceName}.log`),
                maxsize: 20 * 1024 * 1024, // 20 MB
                maxFiles: 10,
                tailable: true, // Keep writing to the base filename and rolling the old ones
            }),
            new winston.transports.Console({
                format: winston.format.combine(
                    winston.format.colorize(),
                    logFormat
                ),
            }),
        ],
    });
};

// Default logger for generic app logs or backward compatibility
const defaultLogger = createServiceLogger('app');

// Attach factory method to the default logger for backward compatible importing
defaultLogger.createServiceLogger = createServiceLogger;

module.exports = defaultLogger;
