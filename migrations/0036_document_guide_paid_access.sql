-- 0036_document_guide_paid_access.sql
-- Isolated 365-day paid access for the Document Guidance Library.
-- Preview first. Apply to a target D1 database only after verifying its current schema
-- and migration state; production application is part of the approved release procedure.
-- Does not alter Video Learning Center, Digital Seva, Premium Guides, or existing payment tables.

CREATE TABLE IF NOT EXISTS document_guide_payment_orders (
  order_id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL CHECK (guide_id IN ('address-update', 'father-name-update', 'co-update')),
  guide_title TEXT NOT NULL,
  order_amount INTEGER NOT NULL CHECK (order_amount IN (29, 49, 99)),
  order_currency TEXT NOT NULL DEFAULT 'INR' CHECK (order_currency = 'INR'),
  customer_name TEXT NOT NULL,
  customer_name_normalized TEXT NOT NULL,
  customer_phone TEXT NOT NULL CHECK (length(customer_phone) = 10),
  customer_email TEXT,
  payment_session_id TEXT,
  cf_order_id TEXT,
  cf_payment_id TEXT,
  payment_method TEXT,
  order_status TEXT NOT NULL CHECK (order_status IN ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'TERMINATED', 'USER_DROPPED')),
  raw_verification_json TEXT,
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_document_guide_orders_customer_guide
  ON document_guide_payment_orders(customer_phone, guide_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_document_guide_orders_status
  ON document_guide_payment_orders(order_status, updated_at DESC);

-- A customer can have only one active, unresolved checkout for each guide.
CREATE UNIQUE INDEX IF NOT EXISTS idx_document_guide_one_pending_per_customer
  ON document_guide_payment_orders(customer_phone, guide_id)
  WHERE order_status = 'PENDING';

CREATE TABLE IF NOT EXISTS customer_document_guide_access (
  id TEXT PRIMARY KEY,
  customer_phone TEXT NOT NULL CHECK (length(customer_phone) = 10),
  customer_name_normalized TEXT NOT NULL,
  guide_id TEXT NOT NULL CHECK (guide_id IN ('address-update', 'father-name-update', 'co-update')),
  order_id TEXT NOT NULL UNIQUE,
  granted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  is_revoked INTEGER NOT NULL DEFAULT 0 CHECK (is_revoked IN (0, 1)),
  revocation_reason TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(customer_phone, guide_id),
  FOREIGN KEY (order_id) REFERENCES document_guide_payment_orders(order_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_document_guide_access_lookup
  ON customer_document_guide_access(customer_phone, guide_id, is_revoked);
