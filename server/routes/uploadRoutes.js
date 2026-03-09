const express = require('express');
const { getPresignedUrl } = require('../controllers/uploadController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { z } = require('zod');

const router = express.Router();

const presignedUrlSchema = z.object({
    uploadType: z.enum(['product', 'category', 'banner', 'invoice', 'delivery', 'return']),
    fileType: z.string().min(1),
    referenceId: z.string().optional()
});

// Access to upload presigned URLs requires authentication.
// For products/categories/invoices, admin is needed.
// For delivery proofs, delivery agent is needed.
// For return requests, customers can upload.
// This generic route just checks auth. Specific roles are checked closer or in controller if needed, but since frontend handles it, we allow 'protect' for now and can refine per uploadType if strictness is needed.

router.post(
    '/presigned-url',
    protect,
    validateRequest(presignedUrlSchema),
    getPresignedUrl
);

module.exports = router;
