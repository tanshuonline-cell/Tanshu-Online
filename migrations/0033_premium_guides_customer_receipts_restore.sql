-- 0033_premium_guides_customer_receipts_restore.sql
-- Preview-only extension for buyer identity, affirmative policy consent and secure purchase recovery (current Recovery Code flow; dormant OTP groundwork).
-- Apply ONLY to the dedicated Premium Guides PREVIEW D1 database after review.
-- No legacy Digital Seva or Video Learning Center tables are changed.
ALTER TABLE premium_guide_package_orders ADD COLUMN customer_name TEXT;
ALTER TABLE premium_guide_package_orders ADD COLUMN terms_accepted_at TEXT;
ALTER TABLE premium_guide_package_orders ADD COLUMN terms_policy_version TEXT;
ALTER TABLE premium_guide_package_orders ADD COLUMN refund_policy_accepted_at TEXT;
ALTER TABLE premium_guide_package_orders ADD COLUMN refund_policy_version TEXT;

CREATE INDEX IF NOT EXISTS idx_pg_package_orders_name_phone
  ON premium_guide_package_orders(customer_name, customer_phone, created_at DESC);

CREATE TABLE IF NOT EXISTS premium_guide_restore_otps (
  id TEXT PRIMARY KEY,
  customer_name_normalized TEXT NOT NULL,
  customer_phone TEXT NOT NULL CHECK (length(customer_phone)=10),
  otp_hash TEXT NOT NULL,
  client_ip_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_pg_restore_otps_phone_created
  ON premium_guide_restore_otps(customer_phone, created_at DESC);
