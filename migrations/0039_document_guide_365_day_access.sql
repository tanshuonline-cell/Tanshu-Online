-- 0039_document_guide_365_day_access.sql
-- Preview-first: enforce a fixed 365-day access period from verified payment time.
-- Apply ONLY to the dedicated Preview D1 database before deploying this code.

ALTER TABLE customer_document_guide_access
  ADD COLUMN expires_at TEXT;

-- Backfill any existing test or historical access from its original grant time.
UPDATE customer_document_guide_access
SET expires_at = datetime(granted_at, '+365 days')
WHERE expires_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_document_guide_access_expiry
  ON customer_document_guide_access(customer_phone, guide_id, expires_at, is_revoked);
