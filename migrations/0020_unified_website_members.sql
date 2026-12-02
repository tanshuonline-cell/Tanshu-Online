-- Unified website-wide member identity (Preview rollout).
-- Keep legacy contact/CSP/payment identifiers intact; add nullable links for safe migration.
CREATE TABLE IF NOT EXISTS website_members (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT,
  avatar_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_website_members_created ON website_members(created_at DESC);

CREATE TABLE IF NOT EXISTS website_member_categories (
  member_id TEXT NOT NULL REFERENCES website_members(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  first_seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  login_count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (member_id, category)
);
CREATE INDEX IF NOT EXISTS idx_member_categories_category ON website_member_categories(category, last_seen_at DESC);

CREATE TABLE IF NOT EXISTS website_member_audit (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL,
  action TEXT NOT NULL,
  category TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE contact_customers ADD COLUMN member_id TEXT;
CREATE INDEX IF NOT EXISTS idx_contact_customers_member ON contact_customers(member_id);

ALTER TABLE payment_orders ADD COLUMN member_id TEXT;
CREATE INDEX IF NOT EXISTS idx_payment_orders_member ON payment_orders(member_id);

ALTER TABLE customer_video_access ADD COLUMN member_id TEXT;
CREATE INDEX IF NOT EXISTS idx_video_access_member ON customer_video_access(member_id);

-- Link verified legacy CSP OTP customers to the canonical member when their Gmail matches.
ALTER TABLE csp_customers ADD COLUMN member_id TEXT;
CREATE INDEX IF NOT EXISTS idx_csp_customers_member ON csp_customers(member_id);
