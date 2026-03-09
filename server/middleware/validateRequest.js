const { z } = require('zod');
const AppError = require('../utils/AppError');

/**
 * Validates request body, query, or params against a Zod schema.
 * Compatible with Zod v4 (uses error.issues, not error.errors).
 * @param {z.ZodObject} schema
 * @param {'body' | 'query' | 'params'} source
 */
const validateRequest = (schema, source = 'body') => {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            const fields = {};
            // Zod v4: errors are in result.error.issues
            const issues = result.error.issues || [];
            issues.forEach(issue => {
                const path = (issue.path || []).join('.') || 'root';
                fields[path] = issue.message;
            });

            return res.status(400).json({
                success: false,
                errorCode: 'VALIDATION_ERROR',
                message: 'Invalid input',
                fields,
                correlationId: req.correlationId || null
            });
        }

        // Attach parsed (coerced) data back to request
        req[source] = result.data;
        next();
    };
};

module.exports = validateRequest;

