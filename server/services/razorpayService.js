const Razorpay = require('razorpay');
const crypto = require('crypto');
const logger = require('../utils/logger').createServiceLogger('razorpay');

let instance;

const getRazorpayInstance = () => {
    if (!instance) {
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            logger.warn('Razorpay keys not found in environment variables. Payments will fail.');
            return null;
        }
        instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });
    }
    return instance;
};

exports.createRazorpayOrder = async (amount, currency = 'INR', receipt) => {
    const rzp = getRazorpayInstance();
    if (!rzp) throw new Error('Razorpay not configured');

    const options = {
        amount: amount * 100, // amount in the smallest currency unit (paise)
        currency,
        receipt,
    };

    try {
        const order = await rzp.orders.create(options);
        return order;
    } catch (error) {
        logger.error(`Razorpay order creation failed: ${error.message}`);
        throw error;
    }
};

exports.verifyPayment = (razorpayOrderId, razorpayPaymentId, signature) => {
    const body = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex");

    // Use constant-time comparison to prevent timing attacks, but check length first
    const expectedBuffer = Buffer.from(expectedSignature);
    const signatureBuffer = Buffer.from(signature);
    if (expectedBuffer.length !== signatureBuffer.length) {
        return false;
    }
    return crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
};
