-- Website-wide free Google sign-in gate for contact links.
-- Separate from CSP membership accounts and the independent administrator login.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS contact_access_settings (
  id TEXT PRIMARY KEY CHECK (id = 'global'),
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1)),
  channels_json TEXT NOT NULL DEFAULT '["whatsapp","email","instagram","facebook"]',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO contact_access_settings (id, enabled, channels_json)
VALUES ('global', 1, '["whatsapp","email","instagram","facebook"]');

CREATE TABLE IF NOT EXISTS contact_customers (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT,
  avatar_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_contact_customers_created ON contact_customers(created_at DESC);

CREATE TABLE IF NOT EXISTS contact_access_audit (
  id TEXT PRIMARY KEY,
  admin_username TEXT NOT NULL,
  action TEXT NOT NULL,
  customer_id TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
