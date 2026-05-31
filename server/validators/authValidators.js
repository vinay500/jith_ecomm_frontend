const { z } = require('zod');

const otpRequestSchema = z.object({
    mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile must be 10 digits')
});

const otpVerifySchema = z.object({
    mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile must be 10 digits'),
    otp: z.string().regex(/^[0-9]{6}$/, 'OTP must be 6 digits')
});

module.exports = {
    otpRequestSchema,
    otpVerifySchema
};
