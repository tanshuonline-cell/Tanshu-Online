-- Add optional bilingual descriptions for each paid Academy lesson.
-- Existing lessons remain valid and continue to display their title and thumbnail.
ALTER TABLE academy_course_lessons ADD COLUMN description TEXT;
ALTER TABLE academy_course_lessons ADD COLUMN description_en TEXT;
