-- Optional Bangla text for course content. Empty means "use the English
-- value", so nothing needs to be filled in for the site to keep working.
ALTER TABLE courses ADD COLUMN IF NOT EXISTS title_bn text NOT NULL DEFAULT '';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS subtitle_bn text NOT NULL DEFAULT '';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS description_bn text NOT NULL DEFAULT '';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS highlights_bn jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE sections ADD COLUMN IF NOT EXISTS title_bn text NOT NULL DEFAULT '';

ALTER TABLE lessons ADD COLUMN IF NOT EXISTS title_bn text NOT NULL DEFAULT '';
