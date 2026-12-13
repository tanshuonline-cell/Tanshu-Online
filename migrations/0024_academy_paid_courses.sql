-- Academy course purchases and lessons are intentionally isolated from the legacy Video Learning Center tables.
CREATE TABLE IF NOT EXISTS academy_payment_orders (
  order_id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES website_members(id),
  course_id TEXT NOT NULL,
  course_title TEXT NOT NULL,
  base_amount REAL NOT NULL CHECK (base_amount > 0),
  gst_amount REAL NOT NULL CHECK (gst_amount >= 0),
  total_amount REAL NOT NULL CHECK (total_amount > 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  cf_order_id TEXT,
  payment_session_id TEXT,
  cf_payment_id TEXT,
  order_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (order_status IN ('PENDING','PAID','FAILED','CANCELLED')),
  raw_verification_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_academy_orders_member_course ON academy_payment_orders(member_id, course_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_academy_orders_status ON academy_payment_orders(order_status, updated_at DESC);

CREATE TABLE IF NOT EXISTS academy_course_access (
  member_id TEXT NOT NULL REFERENCES website_members(id),
  course_id TEXT NOT NULL,
  order_id TEXT NOT NULL REFERENCES academy_payment_orders(order_id),
  granted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL,
  is_revoked INTEGER NOT NULL DEFAULT 0 CHECK (is_revoked IN (0,1)),
  PRIMARY KEY (member_id, course_id)
);
CREATE INDEX IF NOT EXISTS idx_academy_access_expiry ON academy_course_access(expires_at, is_revoked);

CREATE TABLE IF NOT EXISTS academy_course_lessons (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  title TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_academy_lessons_course ON academy_course_lessons(course_id, is_published, sort_order);
