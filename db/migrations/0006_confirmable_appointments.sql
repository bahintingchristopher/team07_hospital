ALTER TABLE booking_requests
  DROP CONSTRAINT IF EXISTS booking_requests_status_check;

ALTER TABLE booking_requests
  ADD CONSTRAINT booking_requests_status_check
  CHECK (status IN ('unresolved', 'confirmed', 'cancelled'));

ALTER TABLE booking_requests
  DROP CONSTRAINT IF EXISTS booking_requests_slot_id_key;

CREATE UNIQUE INDEX IF NOT EXISTS booking_requests_active_slot_id_key
  ON booking_requests (slot_id)
  WHERE status IN ('unresolved', 'confirmed');
