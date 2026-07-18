-- Delivery partners for order fulfillment
CREATE TABLE IF NOT EXISTS delivery_partners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Original customer upload + shipment tracking on orders
ALTER TABLE orders ADD COLUMN uploaded_image_url TEXT;
ALTER TABLE orders ADD COLUMN delivery_partner_id TEXT REFERENCES delivery_partners(id);
ALTER TABLE orders ADD COLUMN shipment_number TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_delivery_partner ON orders(delivery_partner_id);
