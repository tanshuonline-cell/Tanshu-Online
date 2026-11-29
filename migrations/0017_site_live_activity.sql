-- Live website activity. Stores short-lived presence only; no IP address or raw email.
CREATE TABLE IF NOT EXISTS site_live_activity (
  visitor_hash TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT 'Guest User',
  tool_label TEXT NOT NULL DEFAULT 'Browsing Website',
  page_path TEXT NOT NULL DEFAULT '/',
  last_seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_site_live_activity_seen
  ON site_live_activity(last_seen_at DESC);
