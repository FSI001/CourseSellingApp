-- Public sign-up and admin-approved enrollments.
CREATE TABLE IF NOT EXISTS enrollment_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  resolved_by uuid REFERENCES users(id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS enrollment_requests_user_course_key ON enrollment_requests (user_id, course_id);
CREATE INDEX IF NOT EXISTS enrollment_requests_status_idx ON enrollment_requests (status);

-- Contact messages sent by a signed-in student are linked to that account.
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS contact_messages_user_id_idx ON contact_messages (user_id);
