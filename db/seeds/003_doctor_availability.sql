INSERT INTO "doctors" ("id", "name", "specialty", "hospitalId")
SELECT id, name, specialty, hospital_id
FROM specialists
WHERE id IN (
  'specialist-001', 'specialist-002', 'specialist-003', 'specialist-004',
  'specialist-005', 'specialist-006', 'specialist-007', 'specialist-008',
  'specialist-009', 'specialist-010'
)
ON CONFLICT ("id") DO NOTHING;

WITH special_slots ("doctorId", "startsAt", "status") AS (
  VALUES
    ('specialist-001', TIMESTAMPTZ '2026-12-08 10:30:00+00', 'BOOKED'::"TimeSlotStatus"),
    ('specialist-002', TIMESTAMPTZ '2026-12-09 09:00:00+00', 'BOOKED'::"TimeSlotStatus"),
    ('specialist-003', TIMESTAMPTZ '2026-12-09 13:30:00+00', 'BOOKED'::"TimeSlotStatus"),
    ('specialist-004', TIMESTAMPTZ '2026-12-10 15:00:00+00', 'BLOCKED'::"TimeSlotStatus"),
    ('specialist-004', TIMESTAMPTZ '2026-12-11 10:30:00+00', 'BOOKED'::"TimeSlotStatus"),
    ('specialist-005', TIMESTAMPTZ '2026-12-11 09:00:00+00', 'BOOKED'::"TimeSlotStatus"),
    ('specialist-006', TIMESTAMPTZ '2026-12-12 13:30:00+00', 'BOOKED'::"TimeSlotStatus"),
    ('specialist-007', TIMESTAMPTZ '2026-12-13 15:00:00+00', 'BOOKED'::"TimeSlotStatus"),
    ('specialist-008', TIMESTAMPTZ '2026-12-14 10:30:00+00', 'BOOKED'::"TimeSlotStatus"),
    ('specialist-009', TIMESTAMPTZ '2026-12-15 09:00:00+00', 'BOOKED'::"TimeSlotStatus"),
    ('specialist-010', TIMESTAMPTZ '2026-12-16 13:30:00+00', 'BOOKED'::"TimeSlotStatus")
),
calendar_slots ("startsAt") AS (
  SELECT (days.day_start + times.slot_time) AT TIME ZONE 'UTC'
  FROM generate_series(
    TIMESTAMP '2026-12-07 00:00:00',
    TIMESTAMP '2026-12-20 00:00:00',
    INTERVAL '1 day'
  ) AS days(day_start)
  CROSS JOIN (
    VALUES
      (TIME '09:00'),
      (TIME '10:30'),
      (TIME '13:30'),
      (TIME '15:00')
  ) AS times(slot_time)
)
INSERT INTO "time_slots" (
  "id", "doctorId", "startsAt", "durationMinutes", "status", "createdAt", "updatedAt"
)
SELECT
  gen_random_uuid()::text,
  doctors.id,
  calendar_slots."startsAt",
  90,
  COALESCE(special_slots.status, 'AVAILABLE'::"TimeSlotStatus"),
  CURRENT_TIMESTAMP::timestamp(3),
  CURRENT_TIMESTAMP::timestamp(3)
FROM doctors
CROSS JOIN calendar_slots
LEFT JOIN special_slots
  ON special_slots."doctorId" = doctors.id
  AND special_slots."startsAt" = calendar_slots."startsAt"
ON CONFLICT DO NOTHING;

INSERT INTO "bookings" ("id", "timeSlotId", "patientId", "status", "createdAt")
SELECT
  booking.id,
  time_slot.id,
  booking.patient_id,
  'CONFIRMED'::"BookingStatus",
  CURRENT_TIMESTAMP::timestamp(3)
FROM (
  VALUES
    ('70000000-0000-4000-8000-000000000001', 'specialist-001', TIMESTAMPTZ '2026-12-08 10:30:00+00', 'patient-001'),
    ('70000000-0000-4000-8000-000000000002', 'specialist-002', TIMESTAMPTZ '2026-12-09 09:00:00+00', 'patient-002'),
    ('70000000-0000-4000-8000-000000000003', 'specialist-003', TIMESTAMPTZ '2026-12-09 13:30:00+00', 'patient-003'),
    ('70000000-0000-4000-8000-000000000004', 'specialist-004', TIMESTAMPTZ '2026-12-11 10:30:00+00', 'patient-004'),
    ('70000000-0000-4000-8000-000000000005', 'specialist-005', TIMESTAMPTZ '2026-12-11 09:00:00+00', 'patient-005'),
    ('70000000-0000-4000-8000-000000000006', 'specialist-006', TIMESTAMPTZ '2026-12-12 13:30:00+00', 'patient-006'),
    ('70000000-0000-4000-8000-000000000007', 'specialist-007', TIMESTAMPTZ '2026-12-13 15:00:00+00', 'patient-007'),
    ('70000000-0000-4000-8000-000000000008', 'specialist-008', TIMESTAMPTZ '2026-12-14 10:30:00+00', 'patient-008'),
    ('70000000-0000-4000-8000-000000000009', 'specialist-009', TIMESTAMPTZ '2026-12-15 09:00:00+00', 'patient-009'),
    ('70000000-0000-4000-8000-000000000010', 'specialist-010', TIMESTAMPTZ '2026-12-16 13:30:00+00', 'patient-010')
) AS booking(id, doctor_id, starts_at, patient_id)
JOIN "time_slots" AS time_slot
  ON time_slot."doctorId" = booking.doctor_id
  AND time_slot."startsAt" = booking.starts_at
ON CONFLICT DO NOTHING;
