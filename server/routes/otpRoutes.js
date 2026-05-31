const express = require('express');
const { getOtps } = require('../controllers/otpController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

// All OTP routes are admin-only
router.use(protect, authorize('admin'));

router.route('/')
    .get(getOtps);

module.exports = router;
