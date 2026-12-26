-- 0031_premium_guide_video_lessons.sql
-- Additive course lessons for Premium Guides. One guide-level video purchase
-- unlocks every published lesson attached to that guide.
-- Apply to PREVIEW D1 only after reviewing the Preview code. Never run in production
-- until the customer has tested the Preview and explicitly approved production.

CREATE TABLE IF NOT EXISTS premium_guide_video_lessons (
  id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL,
  lesson_number INTEGER NOT NULL CHECK (lesson_number > 0),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL CHECK (source_type IN (
    'google-drive', 'youtube-unlisted', 'youtube-public', 'cloudflare-stream'
  )),
  source_url TEXT NOT NULL,
  thumbnail_url TEXT,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (guide_id) REFERENCES premium_guides(id) ON DELETE CASCADE,
  UNIQUE (guide_id, lesson_number)
);

CREATE INDEX IF NOT EXISTS idx_premium_guide_video_lessons_order
  ON premium_guide_video_lessons(guide_id, is_published, lesson_number);
