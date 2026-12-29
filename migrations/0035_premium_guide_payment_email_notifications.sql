-- 0035_premium_guide_payment_email_notifications.sql
-- Apply ONLY to the Tanshu Online PREVIEW main D1 database (DB binding).
-- Idempotent delivery ledger for Premium Guides payment confirmation emails.
-- Does not alter Video Learning Center, Digital Seva, legacy guide data, or Production.

CREATE TABLE IF NOT EXISTS premium_guide_payment_email_log (
  order_id TEXT PRIMARY KEY,
  recipient_email TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('SENDING', 'SENT', 'FAILED')),
  last_error TEXT,
  sent_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pg_payment_email_status_created
  ON premium_guide_payment_email_log(status, created_at DESC);
