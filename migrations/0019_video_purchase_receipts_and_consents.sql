-- Video purchase identity, affirmative policy consent and customer receipt fields.
-- Apply ONLY to the dedicated Tanshu Online Preview D1 database after confirming
-- the Pages Preview DB binding. Never apply this file to Production without a
-- separately reviewed release migration and explicit approval.
ALTER TABLE payment_orders ADD COLUMN customer_name TEXT;
ALTER TABLE payment_orders ADD COLUMN terms_accepted_at TEXT;
ALTER TABLE payment_orders ADD COLUMN terms_policy_version TEXT;
ALTER TABLE payment_orders ADD COLUMN refund_policy_accepted_at TEXT;
ALTER TABLE payment_orders ADD COLUMN refund_policy_version TEXT;
ALTER TABLE payment_orders ADD COLUMN receipt_reference TEXT;
ALTER TABLE payment_orders ADD COLUMN paid_at TEXT;
ALTER TABLE payment_orders ADD COLUMN payer_name TEXT;
ALTER TABLE payment_orders ADD COLUMN payer_name_source TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_orders_receipt_reference
  ON payment_orders(receipt_reference)
  WHERE receipt_reference IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_payment_orders_customer_name
  ON payment_orders(customer_name);
