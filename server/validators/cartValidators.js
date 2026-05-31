const { z } = require('zod');

const addToCartSchema = z.object({
    variant_id: z.number().int().positive('variant_id must be a valid positive integer id'),
    quantity: z.number().int().positive('Quantity must be a positive integer')
});

const updateCartItemSchema = z.object({
    quantity: z.number().int().positive('Quantity must be a positive integer')
});

module.exports = { addToCartSchema, updateCartItemSchema };
