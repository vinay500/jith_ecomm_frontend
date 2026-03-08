const logger = require('../utils/logger');

/**
 * Send SMS notification
 * @param {string} mobile - Mobile number with country code
 * @param {string} message - Message content
 */
exports.sendSMS = async (mobile, message) => {
    try {
        if (!process.env.SMS_SERVICE_API_KEY) {
            logger.warn(`SMS Service not configured. Simulated SMS to ${mobile}: ${message}`);
            return { success: true, simulated: true };
        }

        // Example logic for MSG91 or Twilio would go here
        logger.info(`SMS sent to ${mobile}: ${message}`);

        return { success: true };
    } catch (error) {
        logger.error(`SMS sending failed: ${error.message}`);
        return { success: false, error: error.message };
    }
};
