const { S3Client, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { createPresignedPost } = require('@aws-sdk/s3-presigned-post');
const { v4: uuidv4 } = require('uuid');
const logger = require('./logger');
const AppError = require('./AppError');

// Initialize S3 Client
const s3Client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

/**
 * Generates a presigned URL and fields for a direct frontend-to-S3 upload
 * @param {string} prefix - The folder prefix (e.g., 'products/images/<id>/')
 * @param {string} fileType - The precise content type of the file (e.g., 'image/jpeg')
 * @param {number} maxSize - Maximum file size in bytes
 * @returns {Promise<Object>} Object containing url, fields, expected file key and full url
 */
const generatePresignedUploadUrl = async (prefix, fileType, maxSize) => {
    try {
        if (!BUCKET_NAME) {
            throw new Error('AWS_S3_BUCKET_NAME is not configured');
        }

        // Generate a UUID to use for the file mapping
        const fileExtension = fileType.split('/')[1] || 'bin';
        const uuid = uuidv4();
        const key = `${prefix}${prefix.endsWith('/') ? '' : '/'}${uuid}.${fileExtension}`;

        const Conditions = [
            ['content-length-range', 0, maxSize],
            ['eq', '$Content-Type', fileType]
        ];

        const { url, fields } = await createPresignedPost(s3Client, {
            Bucket: BUCKET_NAME,
            Key: key,
            Conditions,
            Fields: {
                key,
                'Content-Type': fileType
            },
            Expires: 300, // Valid for 5 minutes
        });

        const fullUrl = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

        return {
            postUrl: url,
            fields,
            fileKey: key,
            targetUrl: fullUrl
        };
    } catch (error) {
        logger.error('Error generating Presigned URL:', error);
        throw new AppError('Could not generate upload URL', 500);
    }
};

/**
 * Deletes an object from S3 using its key
 * @param {string} key - The exact path string of the object within the bucket
 */
const deleteS3Object = async (key) => {
    try {
        if (!key) return true;

        await s3Client.send(new DeleteObjectCommand({
            Bucket: BUCKET_NAME,
            Key: key
        }));
        return true;
    } catch (error) {
        logger.error(`Error deleting object from S3 (key: ${key}):`, error);
        throw new AppError('Error communicating with storage service', 500);
    }
};

module.exports = {
    s3Client,
    generatePresignedUploadUrl,
    deleteS3Object,
    BUCKET_NAME
};
