-- 0034_main_db_premium_guide_package_payments.sql
-- Additive Preview-first migration: move NEW Premium Guides order and entitlement
-- records into the main Tanshu Online DB. Keep guide catalogue/content in its
-- existing Premium Guides store for compatibility. No legacy rows are deleted.
-- Apply ONLY to the Tanshu Online PREVIEW DB after confirming its DB binding.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS premium_guide_package_orders (
  order_id TEXT PRIMARY KEY,
  cf_order_id TEXT UNIQUE,
  guide_id TEXT NOT NULL,
  package_type TEXT NOT NULL CHECK (package_type IN (
    'written_audio', 'video', 'bundle', 'written_to_video', 'video_to_written'
  )),
  amount_paise INTEGER NOT NULL CHECK (amount_paise IN (3000, 4900, 8000, 9900, 12900)),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  customer_phone TEXT NOT NULL CHECK (length(customer_phone) = 10),
  customer_email TEXT,
  customer_name TEXT,
  terms_accepted_at TEXT,
  terms_policy_version TEXT,
  refund_policy_accepted_at TEXT,
  refund_policy_version TEXT,
  payment_session_id TEXT,
  order_status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (order_status IN ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'USER_DROPPED')),
  cf_payment_id TEXT UNIQUE,
  payment_method TEXT,
  raw_verification_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_main_pg_orders_customer
  ON premium_guide_package_orders(customer_phone, guide_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_main_pg_orders_name_phone
  ON premium_guide_package_orders(customer_name, customer_phone, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_main_pg_orders_status
  ON premium_guide_package_orders(order_status, created_at DESC);

CREATE TABLE IF NOT EXISTS premium_guide_entitlements (
  id TEXT PRIMARY KEY,
  customer_phone TEXT NOT NULL CHECK (length(customer_phone) = 10),
  customer_email TEXT,
  guide_id TEXT NOT NULL,
  entitlement TEXT NOT NULL CHECK (entitlement IN ('written', 'audio', 'video')),
  source_order_id TEXT NOT NULL,
  granted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  is_revoked INTEGER NOT NULL DEFAULT 0 CHECK (is_revoked IN (0, 1)),
  revocation_reason TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(source_order_id, entitlement),
  FOREIGN KEY (source_order_id) REFERENCES premium_guide_package_orders(order_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_main_pg_entitlements_customer
  ON premium_guide_entitlements(customer_phone, guide_id, entitlement, is_revoked);
CREATE INDEX IF NOT EXISTS idx_main_pg_entitlements_source_order
  ON premium_guide_entitlements(source_order_id);

CREATE TABLE IF NOT EXISTS premium_guide_restore_otps (
  id TEXT PRIMARY KEY,
  customer_name_normalized TEXT NOT NULL,
  customer_phone TEXT NOT NULL CHECK (length(customer_phone) = 10),
  otp_hash TEXT NOT NULL,
  client_ip_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_main_pg_restore_otps_phone_created
  ON premium_guide_restore_otps(customer_phone, created_at DESC);
