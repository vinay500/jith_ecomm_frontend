const { z } = require('zod');

const addToCartSchema = z.object({
    product_id: z.string().uuid('product_id must be a valid UUID'),
    quantity: z.number().int().positive('Quantity must be a positive integer')
});

const updateCartItemSchema = z.object({
    quantity: z.number().int().positive('Quantity must be a positive integer')
});

module.exports = { addToCartSchema, updateCartItemSchema };
