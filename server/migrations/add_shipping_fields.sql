-- Migration: Add shipping-related fields for Delhivery integration
-- Date: 2026-04-01

-- Products: shipping metadata
ALTER TABLE products ADD COLUMN IF NOT EXISTS hsn_code VARCHAR(20);
ALTER TABLE products ADD COLUMN IF NOT EXISTS shipment_length DECIMAL(8,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS shipment_width DECIMAL(8,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS shipment_height DECIMAL(8,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_fragile BOOLEAN DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_dangerous_good BOOLEAN DEFAULT false;

-- Warehouses: seller/return contact info
ALTER TABLE warehouses ADD COLUMN IF NOT EXISTS contact_name VARCHAR(100);
ALTER TABLE warehouses ADD COLUMN IF NOT EXISTS email VARCHAR(100);

-- Shipments: enriched Delhivery tracking
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS waybill VARCHAR(100);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS shipping_mode VARCHAR(20);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS payment_mode VARCHAR(20);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS estimated_weight_gm DECIMAL(10,2);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS actual_weight_gm DECIMAL(10,2);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS pickup_location_name VARCHAR(100);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS delhivery_response JSONB;
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS label_url VARCHAR(500);
