-- Add a separate public thumbnail for each Academy paid lesson.
-- The paid YouTube URL remains protected by the entitlement-checked lessons API.
ALTER TABLE academy_course_lessons ADD COLUMN thumbnail_url TEXT;
