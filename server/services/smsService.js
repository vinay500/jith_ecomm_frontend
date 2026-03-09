const logger = require('../utils/logger');

// Simulated Background Queue Execution using promises and setImmediate to ensure 
// it doesn't block the main event loop resolving client requests.
// In a full production setup with high scale, this transitions easily to Redis + BullMQ.

class SMSService {
    constructor() {
        this.provider = process.env.SMS_PROVIDER || 'mock'; // e.g., 'twilio', 'msg91'
    }

    /**
     * Dispatch SMS asynchronously without waiting for provider response
     * @param {string} mobile 
     * @param {string} message 
     */
    async sendSMS(mobile, message, attempt = 1) {
        // We wrap the actual dispatch logic in a non-blocking background queue style execution
        setImmediate(async () => {
            try {
                if (this.provider === 'twilio') {
                    // Logic for Twilio
                    // await twilioClient.messages.create({ body: message, to: mobile, from: '...' })
                    logger.info(`[SMS - Twilio] Sent to ${mobile}: ${message}`);
                } else if (this.provider === 'msg91') {
                    // Logic for Msg91
                    logger.info(`[SMS - Msg91] Sent to ${mobile}: ${message}`);
                } else {
                    // Mock fallback for dev/testing
                    logger.info(`[SMS - Mock] Successfully delivered to ${mobile}: ${message}`);
                }
            } catch (error) {
                const maskedMobile = mobile.substring(0, 2) + 'XXXXX' + mobile.substring(mobile.length - 3);

                if (attempt === 1) {
                    logger.warn(`SMS Dispatch Failed for ${maskedMobile}: ${error.message}. Retrying in 5 seconds...`);
                    // Retry once after 5 seconds per TRD 11.3
                    setTimeout(() => {
                        this.sendSMS(mobile, message, 2);
                    }, 5000);
                } else {
                    // Second failure -> log and abandon
                    logger.warn(`SMS Dispatch Failed (2nd attempt) for ${maskedMobile}: ${error.message}. Abandoning.`);
                }
            }
        });

        // Return immediately acknowledging job enqueued
        return { queued: true };
    }

    /**
     * Standardized wrapper for sending OTPs
     * @param {string} mobile 
     * @param {string} otp 
     */
    async sendOTP(mobile, otp) {
        const msg = `Your NC Techvastra verification code is ${otp}. It will expire in 10 minutes.`;
        return this.sendSMS(mobile, msg);
    }
}

module.exports = new SMSService();
