const { z } = require('zod');

// Schema for checkout request body
const checkoutSchema = z.object({
    paymentMethod: z.enum(['RAZORPAY', 'COD'], {
        errorMap: () => ({ message: "paymentMethod must be 'RAZORPAY' or 'COD'" })
    }),
    shippingAddress: z.object({
        fullName: z.string().min(2, 'Full name is required'),
        line1: z.string().min(5, 'Address line 1 is required'),
        line2: z.string().optional(),
        city: z.string().min(2, 'City is required'),
        state: z.string().min(2, 'State is required'),
        pincode: z.string().regex(/^[0-9]{6}$/, 'Pincode must be 6 digits'),
        mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile must be 10 digits')
    })
});

// Schema for adding/updating a cart item
const cartItemSchema = z.object({
    product_id: z.string().uuid('product_id must be a valid UUID'),
    quantity: z.number().int().positive('Quantity must be a positive integer')
});

module.exports = {
    checkoutSchema,
    cartItemSchema
};
