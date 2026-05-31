const { z } = require('zod');

const variantSchema = z.object({
    sku: z.string().min(3, 'SKU must be at least 3 characters').optional(), // Auto-generated if not provided
    price: z.number().positive('Price must be positive'),
    compare_at_price: z.number().positive().optional(),
    weight: z.number().optional(),
    barcode: z.string().optional(),
    stock: z.number().int().min(0).optional().default(0),
    variant_value_ids: z.array(z.number().int().positive()).optional() // e.g. [1, 5] for Color:Black + Size:M
});

const imageSchema = z.object({
    url: z.string().url('Image URL must be a valid URL'),
    is_primary: z.boolean().optional(),
    display_order: z.number().int().optional()
});

const specificationSchema = z.object({
    specification_id: z.number().int().positive(),
    value: z.string().min(1)
});

const createProductSchema = z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    description: z.string().optional(),
    category_id: z.number().int().positive('category_id must be a valid integer ID'),
    state_id: z.number().int().positive().optional(),
    brand: z.string().optional(),
    mrp: z.number().positive('MRP must be a positive number').optional(),
    is_active: z.boolean().optional().default(true),
    variants: z.array(variantSchema).optional(),
    images: z.array(imageSchema).min(1, 'At least one product image is required'),
    specifications: z.array(specificationSchema).optional()
});

const updateProductSchema = z.object({
    name: z.string().min(3).optional(),
    description: z.string().optional(),
    category_id: z.number().int().positive().optional(),
    state_id: z.number().int().positive().optional(),
    brand: z.string().optional(),
    mrp: z.number().positive().optional(),
    is_active: z.boolean().optional()
});

module.exports = { createProductSchema, updateProductSchema };
