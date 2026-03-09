const { z } = require('zod');

const createProductSchema = z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    brand: z.string().min(1, 'Brand is required'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    mrp: z.coerce.number().positive('MRP must be a positive number'),
    selling_price: z.coerce.number().positive('Selling price must be a positive number'),
    stock: z.coerce.number().int().min(0, 'Stock cannot be negative').default(0),
    category_id: z.string().uuid('category_id must be a valid UUID'),
    tags: z.array(z.string()).optional().default([]),
    is_active: z.boolean().optional().default(true)
}).refine(data => data.selling_price <= data.mrp, {
    message: 'Selling price cannot be greater than MRP',
    path: ['selling_price']
});

const updateProductSchema = z.object({
    name: z.string().min(3).optional(),
    brand: z.string().min(1).optional(),
    description: z.string().min(10).optional(),
    mrp: z.coerce.number().positive().optional(),
    selling_price: z.coerce.number().positive().optional(),
    stock: z.coerce.number().int().min(0).optional(),
    category_id: z.string().uuid().optional(),
    tags: z.array(z.string()).optional(),
    is_active: z.boolean().optional()
});

module.exports = { createProductSchema, updateProductSchema };

