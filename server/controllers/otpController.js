const asyncHandler = require('../middleware/asyncHandler');
const { OTP, OtpPurpose } = require('../models');

// @desc    Get all OTPs (Admin view for user logins)
// @route   GET /api/v1/otps
// @access  Private/Admin
exports.getOtps = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const offset = (page - 1) * limit;

    const { count, rows } = await OTP.findAndCountAll({
        order: [['created_at', 'DESC']],
        limit,
        offset,
        attributes: ['id', 'mobile_number', 'purpose_id', 'attempts', 'max_attempts', 'expires_at', 'verified', 'status', 'created_at'],
        include: [{
            model: OtpPurpose,
            attributes: [['name', 'purpose_name']], // Alias for frontend compatibility
            required: false
        }]
    });

    res.status(200).json({
        success: true,
        data: rows,
        pagination: {
            total: count,
            page,
            pages: Math.ceil(count / limit),
            limit
        }
    });
});
