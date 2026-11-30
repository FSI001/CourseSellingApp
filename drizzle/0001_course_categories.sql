ALTER TABLE courses ALTER COLUMN level SET DEFAULT 'ssc';

UPDATE courses
SET level = 'other'
WHERE level NOT IN ('ssc', 'hsc', 'other');
