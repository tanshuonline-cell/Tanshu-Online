-- 0039_document_guide_365_day_access.sql
-- Enforce a fixed 365-day access period from verified payment time.
-- Preview first. Apply to a target D1 database only after verifying that 0036 is present
-- and that expires_at is absent; never re-run this migration once the column exists.
-- Production application is part of the approved release procedure.

ALTER TABLE customer_document_guide_access
  ADD COLUMN expires_at TEXT;

-- Backfill any existing test or historical access from its original grant time.
UPDATE customer_document_guide_access
SET expires_at = datetime(granted_at, '+365 days')
WHERE expires_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_document_guide_access_expiry
  ON customer_document_guide_access(customer_phone, guide_id, expires_at, is_revoked);
