const express = require('express');
const { verifyPayment, razorpayWebhook } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// The webhook must be public to receive Razorpay's requests
// Note: express.json() parses body to JSON, but webhooks sometimes need raw body for crypto validation.
// Since express.json is global in server.js, we assume that JSON.stringify matches exact payload, or we handle raw bodies globally.
router.post('/webhook', razorpayWebhook);

// The verification endpoint is called by the frontend after Razorpay popup succeeds
router.post('/verify', protect, verifyPayment);

module.exports = router;
