-- Tracking URL template for delivery partners (use {tracking} for shipment number)
ALTER TABLE delivery_partners ADD COLUMN tracking_url TEXT;
