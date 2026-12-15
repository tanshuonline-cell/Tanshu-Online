-- Persist the editable target-audience field for video catalog entries.
-- This migration only adds video metadata; it does not touch prices, orders, or entitlements.
ALTER TABLE videos ADD COLUMN target_audience TEXT NOT NULL DEFAULT '';
