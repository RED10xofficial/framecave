-- Run once on an EXISTING database (already has orders table, no frames table yet).
-- Safe to skip if you applied src/db/schema.sql on a fresh database.

CREATE TABLE IF NOT EXISTS frames (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  image TEXT NOT NULL,
  price INTEGER NOT NULL,
  offer_price INTEGER,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Run only if frame_id column does not exist yet (ignore error if already added).
ALTER TABLE orders ADD COLUMN frame_id TEXT REFERENCES frames(id);

CREATE INDEX IF NOT EXISTS idx_frames_is_active ON frames(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_frame_id ON orders(frame_id);

-- After this migration, add your frame via Admin → Frames (or POST /admin/frames).
-- Do not seed frames here — the catalog comes from the frames table only.
