const asyncHandler = require('../middleware/asyncHandler');
const { generatePresignedUploadUrl } = require('../utils/s3');
const AppError = require('../utils/AppError');

// @desc    Generate a presigned upload URL for S3
// @route   POST /api/v1/upload/presigned-url
// @access  Private (Needs specific roles depending on prefix type, validated by router middleware)
exports.getPresignedUrl = asyncHandler(async (req, res, next) => {
    const { uploadType, fileType, referenceId } = req.body;

    if (!uploadType || !fileType) {
        throw new AppError('Upload type and file type are required', 400);
    }

    let prefix = '';
    let maxSize = 5 * 1024 * 1024; // Default 5MB
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const allowedDocTypes = ['application/pdf', 'image/jpeg', 'image/png'];

    switch (uploadType) {
        case 'product':
            if (!allowedImageTypes.includes(fileType)) throw new AppError('Invalid product image type', 400);
            if (!referenceId) throw new AppError('Product ID required', 400);
            prefix = `products/images/${referenceId}`;
            break;
        case 'category':
            if (!allowedImageTypes.includes(fileType)) throw new AppError('Invalid category image type', 400);
            prefix = 'categories/images';
            break;
        case 'banner':
            if (!allowedImageTypes.includes(fileType)) throw new AppError('Invalid banner image type', 400);
            prefix = 'banners';
            break;
        case 'invoice':
            if (!allowedDocTypes.includes(fileType)) throw new AppError('Invalid invoice file type', 400);
            if (!referenceId) throw new AppError('Purchase ID required', 400);
            prefix = `purchases/invoices/${referenceId}`;
            maxSize = 10 * 1024 * 1024; // 10MB
            break;
        case 'delivery':
            if (!['image/jpeg', 'image/png'].includes(fileType)) throw new AppError('Invalid delivery proof image type', 400);
            if (!referenceId) throw new AppError('Order ID required', 400);
            prefix = `delivery/proofs/${referenceId}`;
            break;
        case 'return':
            if (!['image/jpeg', 'image/png'].includes(fileType)) throw new AppError('Invalid return request image type', 400);
            if (!referenceId) throw new AppError('Return Request ID required', 400);
            prefix = `returns/images/${referenceId}`;
            break;
        default:
            throw new AppError('Invalid upload type', 400);
    }

    const presignedData = await generatePresignedUploadUrl(prefix, fileType, maxSize);

    res.status(200).json({
        success: true,
        data: presignedData
    });
});
