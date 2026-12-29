-- 0031_premium_guides_packages.sql
-- Package-based pricing and granular entitlements for Premium Guides.
-- Apply ONLY to the dedicated Premium Guides PREVIEW D1 database.
-- This migration does not modify legacy Video Learning Center or Digital Seva tables.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS premium_guide_package_orders (
  order_id TEXT PRIMARY KEY,
  cf_order_id TEXT UNIQUE,
  guide_id TEXT NOT NULL,
  package_type TEXT NOT NULL CHECK (package_type IN (
    'written_audio', 'video', 'bundle',
    'written_to_video', 'video_to_written'
  )),
  amount_paise INTEGER NOT NULL CHECK (amount_paise IN (3000, 4900, 8000, 9900, 12900)),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  customer_phone TEXT NOT NULL CHECK (length(customer_phone) = 10),
  customer_email TEXT,
  payment_session_id TEXT,
  order_status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (order_status IN ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'USER_DROPPED')),
  cf_payment_id TEXT UNIQUE,
  payment_method TEXT,
  raw_verification_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (guide_id) REFERENCES premium_guides(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_pg_package_orders_customer
  ON premium_guide_package_orders(customer_phone, guide_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pg_package_orders_status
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
  FOREIGN KEY (guide_id) REFERENCES premium_guides(id) ON DELETE RESTRICT,
  FOREIGN KEY (source_order_id) REFERENCES premium_guide_package_orders(order_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_pg_entitlements_customer
  ON premium_guide_entitlements(customer_phone, guide_id, entitlement, is_revoked);
CREATE INDEX IF NOT EXISTS idx_pg_entitlements_source_order
  ON premium_guide_entitlements(source_order_id);
