ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users
  ADD CONSTRAINT users_role_check
  CHECK (role IN ('patient', 'pending_doctor', 'rejected_doctor', 'doctor', 'admin'));

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_links_check;
ALTER TABLE users
  ADD CONSTRAINT users_role_links_check CHECK (
    (role = 'patient' AND specialist_id IS NULL)
    OR (role = 'pending_doctor' AND patient_id IS NULL AND specialist_id IS NULL)
    OR (role = 'rejected_doctor' AND patient_id IS NULL AND specialist_id IS NULL)
    OR (role = 'doctor' AND specialist_id IS NOT NULL AND patient_id IS NULL)
    OR (role = 'admin' AND patient_id IS NULL AND specialist_id IS NULL)
  );

CREATE TABLE IF NOT EXISTS doctor_application_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reviewer_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  decision text NOT NULL CHECK (decision IN ('approved', 'rejected', 'reopened')),
  specialist_id text REFERENCES specialists(id) ON DELETE RESTRICT,
  reviewed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS doctor_application_reviews_user_id_idx
  ON doctor_application_reviews (user_id, reviewed_at DESC);
