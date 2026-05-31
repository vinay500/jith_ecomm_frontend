const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');

// @desc    Upload an image directly to Cloudinary
// @route   POST /api/v1/upload
// @access  Private
exports.uploadImage = asyncHandler(async (req, res, next) => {
    if (!req.file) {
        throw new AppError('Please upload a file', 400);
    }

    res.status(200).json({
        success: true,
        message: 'Image uploaded successfully',
        image: req.file.path // Cloudinary secure URL
    });
});
