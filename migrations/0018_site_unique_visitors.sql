-- Persistent, privacy-preserving unique visitor totals (one record per browser ID).
CREATE TABLE IF NOT EXISTS site_unique_visitors (
  visitor_hash TEXT PRIMARY KEY,
  first_seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_site_unique_visitors_last_seen
  ON site_unique_visitors(last_seen_at DESC);
