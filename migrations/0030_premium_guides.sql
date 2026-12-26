-- 0030_premium_guides.sql
-- Dedicated Premium Guides catalogue, checkout orders and entitlements.
-- Apply ONLY to the Tanshu Online PREVIEW D1 database first.
-- Do not apply to production until preview verification and explicit approval.
-- This migration intentionally does not alter the existing videos/payment_orders/
-- customer_video_access tables used by Video Learning Center.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS premium_guides (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0, 1)),
  homepage_featured INTEGER NOT NULL DEFAULT 0 CHECK (homepage_featured IN (0, 1)),

  blog_enabled INTEGER NOT NULL DEFAULT 1 CHECK (blog_enabled IN (0, 1)),
  blog_access_mode TEXT NOT NULL DEFAULT 'free'
    CHECK (blog_access_mode IN ('free', 'paid')),
  blog_price_paise INTEGER NOT NULL DEFAULT 0
    CHECK (blog_price_paise >= 0 AND blog_price_paise <= 100000000),
  -- Full written content is kept server-side here; public APIs must omit it
  -- unless the blog is free or the customer has a verified entitlement.
  blog_content_json TEXT NOT NULL DEFAULT '{}',

  audio_enabled INTEGER NOT NULL DEFAULT 0 CHECK (audio_enabled IN (0, 1)),
  audio_source_type TEXT
    CHECK (audio_source_type IS NULL OR audio_source_type IN ('google-drive', 'youtube', 'external')),
  audio_source_url TEXT,

  video_enabled INTEGER NOT NULL DEFAULT 0 CHECK (video_enabled IN (0, 1)),
  video_access_mode TEXT NOT NULL DEFAULT 'paid'
    CHECK (video_access_mode IN ('free', 'paid')),
  video_price_paise INTEGER NOT NULL DEFAULT 0
    CHECK (video_price_paise >= 0 AND video_price_paise <= 100000000),
  video_title TEXT NOT NULL DEFAULT '',
  video_description TEXT NOT NULL DEFAULT '',
  video_source_type TEXT
    CHECK (video_source_type IS NULL OR video_source_type IN (
      'google-drive', 'youtube-unlisted', 'youtube-public', 'cloudflare-stream'
    )),
  video_source_url TEXT,
  video_thumbnail_url TEXT,

  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_premium_guides_published
  ON premium_guides(is_published, created_at DESC);

CREATE TABLE IF NOT EXISTS premium_guide_orders (
  order_id TEXT PRIMARY KEY,
  cf_order_id TEXT UNIQUE,
  guide_id TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('blog', 'video')),
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0 AND amount_paise <= 100000000),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  payment_session_id TEXT,
  order_status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (order_status IN ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'USER_DROPPED')),
  cf_payment_id TEXT UNIQUE,
  payment_method TEXT,
  raw_verification_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (guide_id) REFERENCES premium_guides(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_premium_guide_orders_status
  ON premium_guide_orders(order_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_premium_guide_orders_customer
  ON premium_guide_orders(customer_phone, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_premium_guide_orders_guide_content
  ON premium_guide_orders(guide_id, content_type, order_status);

CREATE TABLE IF NOT EXISTS premium_guide_access (
  id TEXT PRIMARY KEY,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  guide_id TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('blog', 'video')),
  order_id TEXT NOT NULL UNIQUE,
  granted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT,
  is_revoked INTEGER NOT NULL DEFAULT 0 CHECK (is_revoked IN (0, 1)),
  revocation_reason TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (guide_id) REFERENCES premium_guides(id) ON DELETE RESTRICT,
  FOREIGN KEY (order_id) REFERENCES premium_guide_orders(order_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_premium_guide_access_lookup
  ON premium_guide_access(customer_phone, guide_id, content_type, is_revoked);
CREATE INDEX IF NOT EXISTS idx_premium_guide_access_guide
  ON premium_guide_access(guide_id, content_type, granted_at DESC);
