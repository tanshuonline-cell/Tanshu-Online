-- Persist the Hindi and English About This Video text managed from Admin.
-- Additive only: existing video descriptions, prices, sources, and access records remain unchanged.
ALTER TABLE videos ADD COLUMN about_hi TEXT;
ALTER TABLE videos ADD COLUMN about_en TEXT;
