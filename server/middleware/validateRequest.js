const { z, ZodError } = require('zod');
const AppError = require('../utils/AppError');

/**
 * Validates request body, query, or params against a Zod schema
 * @param {z.ZodObject} schema 
 * @param {'body' | 'query' | 'params'} source 
 */
const validateRequest = (schema, source = 'body') => {
    return (req, res, next) => {
        try {
            schema.parse(req[source]);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                // Return a detailed list of every failed field as requested by TRD
                const fields = {};
                error.errors.forEach(err => {
                    const path = err.path.join('.');
                    fields[path] = err.message;
                });

                res.status(400).json({
                    success: false,
                    errorCode: 'VALIDATION_ERROR',
                    fields
                });
            } else {
                next(error);
            }
        }
    };
};

module.exports = validateRequest;
