-- Optional Bangla notes for a lesson. Empty means "use the English value".
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS description_bn text NOT NULL DEFAULT '';
