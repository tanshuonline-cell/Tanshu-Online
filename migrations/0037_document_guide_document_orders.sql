-- 0037_document_guide_document_orders.sql
-- Isolated per-document checkout records for the Document Guidance Library.
-- Preview first. Apply to a target D1 database only after verifying its current schema
-- and migration state; production application is part of the approved release procedure.
-- Existing whole-guide orders/access and all other payment systems remain untouched.

CREATE TABLE IF NOT EXISTS document_guide_document_payment_orders (
  order_id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL CHECK (guide_id IN ('address-update', 'father-name-update', 'co-update')),
  document_id TEXT NOT NULL CHECK (length(document_id) BETWEEN 1 AND 80),
  document_title TEXT NOT NULL,
  guide_title TEXT NOT NULL,
  order_type TEXT NOT NULL CHECK (order_type IN ('DEMO', 'CUSTOM_ASSISTANCE')),
  order_amount INTEGER NOT NULL CHECK (
    (order_type = 'DEMO' AND order_amount = 10) OR
    (order_type = 'CUSTOM_ASSISTANCE' AND order_amount = 149)
  ),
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

CREATE INDEX IF NOT EXISTS idx_document_guide_document_orders_customer
  ON document_guide_document_payment_orders(customer_phone, guide_id, document_id, order_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_document_guide_document_orders_status
  ON document_guide_document_payment_orders(order_status, updated_at DESC);

-- One unresolved checkout at a time for the exact customer/document/order type.
CREATE UNIQUE INDEX IF NOT EXISTS idx_document_guide_document_one_pending
  ON document_guide_document_payment_orders(customer_phone, guide_id, document_id, order_type)
  WHERE order_status = 'PENDING';

-- A verified paid order is reused for recovery instead of charging again.
CREATE UNIQUE INDEX IF NOT EXISTS idx_document_guide_document_one_paid
  ON document_guide_document_payment_orders(customer_phone, guide_id, document_id, order_type)
  WHERE order_status = 'PAID';
