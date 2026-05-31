const { z } = require('zod');

// Schema for checkout request body
const checkoutSchema = z.object({
    payment_method_name: z.enum(['RAZORPAY', 'COD'], {
        errorMap: () => ({ message: "payment_method_name must be 'RAZORPAY' or 'COD'" })
    }),
    address_id: z.number().int().positive('address_id must be a valid integer ID')
});

// Schema for adding/updating a cart item
const cartItemSchema = z.object({
    variant_id: z.number().int().positive('variant_id must be a valid integer ID'),
    quantity: z.number().int().positive('Quantity must be a positive integer')
});

module.exports = {
    checkoutSchema,
    cartItemSchema
};
