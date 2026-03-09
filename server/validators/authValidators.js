const { z } = require('zod');

const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email format'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile must be 10 digits'),
    role: z.enum(['customer', 'admin', 'delivery']).optional()
});

const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required')
});

const otpRequestSchema = z.object({
    mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile must be 10 digits')
});

const otpVerifySchema = z.object({
    mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile must be 10 digits'),
    otp: z.string().regex(/^[0-9]{6}$/, 'OTP must be 6 digits')
});

module.exports = {
    registerSchema,
    loginSchema,
    otpRequestSchema,
    otpVerifySchema
};
