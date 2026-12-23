-- Add an optional private Google Drive playback source for premium videos.
-- Existing video rows remain unchanged; the URL is only returned after entitlement verification.
ALTER TABLE videos ADD COLUMN google_drive_url TEXT;
