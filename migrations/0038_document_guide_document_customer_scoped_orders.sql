-- 0038_document_guide_document_customer_scoped_orders.sql
-- Allow multiple people in one household to use the same mobile number for different names.
-- Duplicate prevention remains scoped to the same normalized customer, guide, document and order type.
-- Preview first. Apply to a target D1 database only after verifying its current schema
-- and migration state; production application is part of the approved release procedure.

DROP INDEX IF EXISTS idx_document_guide_document_one_pending;
DROP INDEX IF EXISTS idx_document_guide_document_one_paid;

CREATE UNIQUE INDEX IF NOT EXISTS idx_document_guide_document_one_pending
  ON document_guide_document_payment_orders(customer_phone, customer_name_normalized, guide_id, document_id, order_type)
  WHERE order_status = 'PENDING';

CREATE UNIQUE INDEX IF NOT EXISTS idx_document_guide_document_one_paid
  ON document_guide_document_payment_orders(customer_phone, customer_name_normalized, guide_id, document_id, order_type)
  WHERE order_status = 'PAID';
