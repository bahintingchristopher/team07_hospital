INSERT INTO hospitals (
  id, name, description, address, city, region, country, time_zone
)
VALUES
  ('hospital-004', 'Bellhaven Outpatient Pavilion', 'A regional center for specialty consultations, imaging, and ambulatory care.', '1447 Hillsborough Street', 'Raleigh', 'North Carolina', 'United States', 'America/New_York'),
  ('hospital-005', 'Northcairn Regional Clinic', 'A multispecialty clinic providing coordinated primary and specialty care.', '3900 East Colfax Avenue', 'Denver', 'Colorado', 'United States', 'America/Denver'),
  ('hospital-006', 'Juniper Vale Medical Center', 'A community medical center with inpatient, diagnostic, and preventive services.', '811 University Avenue', 'Madison', 'Wisconsin', 'United States', 'America/Chicago'),
  ('hospital-007', 'Westmere Health Pavilion', 'A neighborhood health center offering family medicine and outpatient services.', '1532 North Williams Avenue', 'Portland', 'Oregon', 'United States', 'America/Los_Angeles'),
  ('hospital-008', 'Rivermark Community Hospital', 'A community hospital with emergency, surgical, and rehabilitation services.', '2201 East Highland Avenue', 'Phoenix', 'Arizona', 'United States', 'America/Phoenix'),
  ('hospital-009', 'Oakbourne Specialty Center', 'A specialty center serving patients through physician-led outpatient programs.', '1718 West Kennedy Boulevard', 'Tampa', 'Florida', 'United States', 'America/New_York'),
  ('hospital-010', 'Fairmont Ridge Family Clinic', 'A family clinic providing primary care, screenings, and chronic-care support.', '965 South 900 East', 'Salt Lake City', 'Utah', 'United States', 'America/Denver')
ON CONFLICT (id) DO NOTHING;

INSERT INTO specialists (id, name, specialty, hospital_id)
VALUES
  ('specialist-007', 'Dr. Cameron Patel', 'Neurology', 'hospital-004'),
  ('specialist-008', 'Dr. Naomi Brooks', 'Oncology', 'hospital-005'),
  ('specialist-009', 'Dr. Gabriel Foster', 'Ophthalmology', 'hospital-006'),
  ('specialist-010', 'Dr. Vivian Cole', 'Endocrinology', 'hospital-007')
ON CONFLICT (id) DO NOTHING;

INSERT INTO users (
  id, name, email, role, patient_id, specialist_id, password_hash, created_at
)
VALUES
  ('10000000-0000-4000-8000-000000000001', 'Elena Marin', 'elena.marin@example.com', 'patient', 'patient-001', NULL, '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-10T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'Daniel Soto', 'daniel.soto@example.com', 'patient', 'patient-002', NULL, '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-11T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000003', 'Maya Cortez', 'maya.cortez@example.com', 'patient', 'patient-003', NULL, '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-12T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000004', 'Noah Vega', 'noah.vega@example.com', 'patient', 'patient-004', NULL, '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-13T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000005', 'Dr. Cameron Patel', 'cameron.patel@example.com', 'doctor', NULL, 'specialist-007', '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-14T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000006', 'Dr. Naomi Brooks', 'naomi.brooks@example.com', 'doctor', NULL, 'specialist-008', '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-15T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000007', 'Isabella Morales', 'isabella.morales@example.com', 'pending_doctor', NULL, NULL, '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-16T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000008', 'Ethan Ward', 'ethan.ward@example.com', 'pending_doctor', NULL, NULL, '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-17T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000009', 'Sophia Nguyen', 'sophia.nguyen@example.com', 'rejected_doctor', NULL, NULL, '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-18T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000010', 'Alexandra Hughes', 'alexandra.hughes@example.com', 'admin', NULL, NULL, '$2b$12$rFqIhIrTFgxcKg5DY.FM6OGIvZAHxI9quDbrdxbq1sY0e4AN5Sf4y', '2026-11-19T09:00:00Z')
ON CONFLICT DO NOTHING;

INSERT INTO accounts ("userId", type, provider, "providerAccountId")
VALUES
  ('10000000-0000-4000-8000-000000000001', 'oauth', 'google', '103784219560018421'),
  ('10000000-0000-4000-8000-000000000002', 'oauth', 'github', '6284157392064817'),
  ('10000000-0000-4000-8000-000000000003', 'oauth', 'facebook', '100087542691038421'),
  ('10000000-0000-4000-8000-000000000004', 'oauth', 'google', '109632870415620384'),
  ('10000000-0000-4000-8000-000000000005', 'oauth', 'github', '7149206385172046'),
  ('10000000-0000-4000-8000-000000000006', 'oauth', 'facebook', '100064219875310642'),
  ('10000000-0000-4000-8000-000000000007', 'oauth', 'google', '106421987503168420'),
  ('10000000-0000-4000-8000-000000000008', 'oauth', 'github', '5820619437281506'),
  ('10000000-0000-4000-8000-000000000009', 'oauth', 'facebook', '100093174260581937'),
  ('10000000-0000-4000-8000-000000000010', 'oauth', 'google', '101528493760284159')
ON CONFLICT (provider, "providerAccountId") DO NOTHING;

INSERT INTO doctor_application_reviews (
  id, user_id, reviewer_user_id, decision, specialist_id, reviewed_at
)
VALUES
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000010', 'rejected', NULL, '2026-11-04T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000010', 'reopened', NULL, '2026-11-17T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000010', 'approved', 'specialist-007', '2026-11-28T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000010', 'reopened', NULL, '2026-11-22T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000010', 'approved', 'specialist-008', '2026-12-01T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000010', 'rejected', NULL, '2026-11-18T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000010', 'reopened', NULL, '2026-12-01T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000010', 'rejected', NULL, '2026-11-20T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000010', 'reopened', NULL, '2026-12-02T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000010', 'rejected', NULL, '2026-12-03T10:00:00Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO booking_requests (
  id, requester_kind, requester_subject_id, patient_id, hospital_id,
  specialist_id, slot_id, slot_date, slot_start_time, time_zone, starts_at,
  contact_name, contact_email, contact_phone, reason, submitted_at, status,
  requester_scope, idempotency_key, fingerprint
)
VALUES
  ('30000000-0000-4000-8000-000000000001', 'authenticated', '10000000-0000-4000-8000-000000000001', 'patient-001', 'hospital-001', 'specialist-001', '40000000-0000-4000-8000-000000000001', '2026-11-28', '09:00', 'America/New_York', '2026-11-28T14:00:00Z', 'Elena Marin', 'elena.marin@example.com', '+1-202-555-0101', 'Preventive care follow-up', '2026-11-20T14:00:00Z', 'unresolved', 'authenticated:10000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000002', 'authenticated', '10000000-0000-4000-8000-000000000001', 'patient-001', 'hospital-001', 'specialist-003', '40000000-0000-4000-8000-000000000002', '2026-12-08', '10:00', 'America/New_York', '2026-12-08T15:00:00Z', 'Elena Marin', 'elena.marin@example.com', '+1-202-555-0101', 'Annual wellness consultation', '2026-11-29T14:00:00Z', 'unresolved', 'authenticated:10000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000002', '60000000-0000-4000-8000-000000000002'),
  ('30000000-0000-4000-8000-000000000003', 'authenticated', '10000000-0000-4000-8000-000000000002', 'patient-002', 'hospital-001', 'specialist-003', '40000000-0000-4000-8000-000000000003', '2026-12-11', '11:00', 'America/New_York', '2026-12-11T16:00:00Z', 'Daniel Soto', 'daniel.soto@example.com', '+1-202-555-0102', 'Blood pressure follow-up', '2026-11-30T09:00:00Z', 'unresolved', 'authenticated:10000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000003', '60000000-0000-4000-8000-000000000003'),
  ('30000000-0000-4000-8000-000000000004', 'authenticated', '10000000-0000-4000-8000-000000000002', 'patient-002', 'hospital-002', 'specialist-002', '40000000-0000-4000-8000-000000000004', '2026-12-14', '13:30', 'America/New_York', '2026-12-14T18:30:00Z', 'Daniel Soto', 'daniel.soto@example.com', '+1-202-555-0102', 'Mobility assessment', '2026-12-01T09:00:00Z', 'unresolved', 'authenticated:10000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000004', '60000000-0000-4000-8000-000000000004'),
  ('30000000-0000-4000-8000-000000000005', 'authenticated', '10000000-0000-4000-8000-000000000003', 'patient-003', 'hospital-002', 'specialist-005', '40000000-0000-4000-8000-000000000005', '2026-12-15', '09:30', 'America/New_York', '2026-12-15T14:30:00Z', 'Maya Cortez', 'maya.cortez@example.com', '+1-202-555-0103', 'Routine health consultation', '2026-12-01T11:00:00Z', 'unresolved', 'authenticated:10000000-0000-4000-8000-000000000003', '50000000-0000-4000-8000-000000000005', '60000000-0000-4000-8000-000000000005'),
  ('30000000-0000-4000-8000-000000000006', 'authenticated', '10000000-0000-4000-8000-000000000003', 'patient-003', 'hospital-003', 'specialist-004', '40000000-0000-4000-8000-000000000006', '2026-12-16', '14:00', 'America/Chicago', '2026-12-16T20:00:00Z', 'Maya Cortez', 'maya.cortez@example.com', '+1-202-555-0103', 'Cardiology review', '2026-12-01T11:30:00Z', 'unresolved', 'authenticated:10000000-0000-4000-8000-000000000003', '50000000-0000-4000-8000-000000000006', '60000000-0000-4000-8000-000000000006'),
  ('30000000-0000-4000-8000-000000000007', 'authenticated', '10000000-0000-4000-8000-000000000004', 'patient-004', 'hospital-003', 'specialist-006', '40000000-0000-4000-8000-000000000007', '2026-12-18', '15:00', 'America/Chicago', '2026-12-18T21:00:00Z', 'Noah Vega', 'noah.vega@example.com', '+1-202-555-0104', 'Dermatology consultation', '2026-12-02T11:00:00Z', 'unresolved', 'authenticated:10000000-0000-4000-8000-000000000004', '50000000-0000-4000-8000-000000000007', '60000000-0000-4000-8000-000000000007'),
  ('30000000-0000-4000-8000-000000000008', 'guest', NULL, NULL, 'hospital-004', 'specialist-007', '40000000-0000-4000-8000-000000000008', '2026-12-10', '08:30', 'America/New_York', '2026-12-10T13:30:00Z', 'Grace Bennett', 'grace.bennett@example.com', '+1-919-555-0141', 'Neurology consultation', '2026-12-01T12:00:00Z', 'unresolved', 'guest', '50000000-0000-4000-8000-000000000008', '60000000-0000-4000-8000-000000000008'),
  ('30000000-0000-4000-8000-000000000009', 'authenticated', '10000000-0000-4000-8000-000000000001', 'patient-001', 'hospital-004', 'specialist-007', '40000000-0000-4000-8000-000000000009', '2026-12-22', '10:00', 'America/New_York', '2026-12-22T15:00:00Z', 'Elena Marin', 'elena.marin@example.com', '+1-202-555-0101', 'Neurology follow-up', '2026-12-02T13:00:00Z', 'unresolved', 'authenticated:10000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000009', '60000000-0000-4000-8000-000000000009'),
  ('30000000-0000-4000-8000-000000000010', 'guest', NULL, NULL, 'hospital-003', 'specialist-006', '40000000-0000-4000-8000-000000000010', '2026-11-30', '16:00', 'America/Chicago', '2026-11-30T22:00:00Z', 'Marcus Reed', 'marcus.reed@example.com', '+1-512-555-0142', 'Dermatology consultation', '2026-11-24T13:00:00Z', 'unresolved', 'guest', '50000000-0000-4000-8000-000000000010', '60000000-0000-4000-8000-000000000010')
ON CONFLICT DO NOTHING;

INSERT INTO delivery_requests (
  id, reference_code, patient_id, hospital_id, delivery_address, contact_phone,
  notes, status, estimated_delivery, created_at, updated_at
)
VALUES
  ('delivery-001', 'DEL-2026-9001', 'patient-001', 'hospital-001', '1842 Walnut Street, Apartment 3B, Pittsburgh, PA 15219', '+1-202-555-0101', 'Please leave the parcel with the building concierge if the resident is unavailable.', 'out_for_delivery', 'December 4, 2026, between 3:00 and 5:00 PM Eastern Time', '2026-12-02T09:15:00Z', '2026-12-03T09:15:00Z'),
  ('delivery-002', 'DEL-2026-9002', 'patient-002', 'hospital-001', '927 Penn Avenue, Pittsburgh, PA 15222', '+1-202-555-0102', 'Call the listed number when the courier arrives.', 'awaiting_confirmation', 'Pharmacy review is in progress', '2026-12-02T10:20:00Z', '2026-12-02T10:20:00Z'),
  ('delivery-003', 'DEL-2026-9003', 'patient-003', 'hospital-002', '143 East Town Street, Columbus, OH 43215', '+1-202-555-0103', 'Use the side entrance facing the parking area.', 'preparing', 'December 5, 2026, before 6:00 PM Eastern Time', '2026-12-01T11:30:00Z', '2026-12-03T08:45:00Z'),
  ('delivery-004', 'DEL-2026-9004', 'patient-004', 'hospital-001', '2217 Forbes Avenue, Pittsburgh, PA 15219', '+1-202-555-0104', 'The recipient will be available after 2:00 PM.', 'confirmed', 'Scheduled for December 6, 2026', '2026-12-03T09:40:00Z', '2026-12-03T10:10:00Z'),
  ('delivery-005', 'DEL-2026-9005', 'patient-005', 'hospital-002', '416 East First Avenue, Columbus, OH 43201', '+1-202-555-0105', 'Place the parcel inside the covered entryway.', 'delivered', 'Delivered December 1, 2026 at 4:20 PM Eastern Time', '2026-11-29T12:15:00Z', '2026-12-01T16:20:00Z'),
  ('delivery-006', 'DEL-2026-9006', 'patient-006', 'hospital-002', '803 Summit Street, Columbus, OH 43201', '+1-202-555-0106', 'Please call before leaving the pharmacy.', 'awaiting_confirmation', 'Pharmacy review is in progress', '2026-12-03T08:00:00Z', '2026-12-03T08:00:00Z'),
  ('delivery-007', 'DEL-2026-9007', 'patient-007', 'hospital-002', '255 West Fifth Avenue, Columbus, OH 43201', '+1-202-555-0107', 'Ring the front doorbell once on arrival.', 'preparing', 'December 7, 2026, before 5:00 PM Eastern Time', '2026-12-02T14:10:00Z', '2026-12-03T11:25:00Z'),
  ('delivery-008', 'DEL-2026-9008', 'patient-008', 'hospital-003', '1702 South Congress Avenue, Austin, TX 78704', '+1-202-555-0108', 'The patient requested cancellation before dispatch.', 'cancelled', 'Cancelled at the patient''s request', '2026-11-28T13:40:00Z', '2026-11-29T09:00:00Z'),
  ('delivery-009', 'DEL-2026-9009', 'patient-009', 'hospital-003', '610 West Sixth Street, Austin, TX 78701', '+1-202-555-0109', 'Leave the parcel with the reception desk.', 'delivered', 'Delivered November 30, 2026 at 2:10 PM Central Time', '2026-11-27T15:30:00Z', '2026-11-30T14:10:00Z'),
  ('delivery-010', 'DEL-2026-9010', 'patient-010', 'hospital-003', '1401 South First Street, Austin, TX 78704', '+1-202-555-0110', 'The recipient can accept delivery after 1:00 PM.', 'confirmed', 'Scheduled for December 8, 2026', '2026-12-03T12:00:00Z', '2026-12-03T12:30:00Z')
ON CONFLICT DO NOTHING;

INSERT INTO delivery_items (
  id, delivery_request_id, medicine_id, medicine_name, strength, quantity,
  unit_price
)
VALUES
  ('delivery-item-001', 'delivery-001', 'medicine-001', 'Amoxicillin', '500 mg', 1, 14.50),
  ('delivery-item-002', 'delivery-002', 'medicine-003', 'Lisinopril', '10 mg', 1, 18.00),
  ('delivery-item-003', 'delivery-003', 'medicine-005', 'Cetirizine Hydrochloride', '10 mg', 2, 11.75),
  ('delivery-item-004', 'delivery-004', 'medicine-002', 'Acetaminophen Extra Strength', '500 mg', 2, 8.25),
  ('delivery-item-005', 'delivery-005', 'medicine-006', 'Omeprazole Delayed-Release', '20 mg', 1, 15.90),
  ('delivery-item-006', 'delivery-006', 'medicine-005', 'Cetirizine Hydrochloride', '10 mg', 1, 11.75),
  ('delivery-item-007', 'delivery-007', 'medicine-006', 'Omeprazole Delayed-Release', '20 mg', 1, 15.90),
  ('delivery-item-008', 'delivery-008', 'medicine-007', 'Ibuprofen', '400 mg', 1, 9.50),
  ('delivery-item-009', 'delivery-009', 'medicine-007', 'Ibuprofen', '400 mg', 2, 9.50),
  ('delivery-item-010', 'delivery-010', 'medicine-007', 'Ibuprofen', '400 mg', 1, 9.50)
ON CONFLICT (id) DO NOTHING;

UPDATE hospitals
SET name = 'Willowmere Regional Medical Center',
    description = 'A regional hospital providing emergency, surgical, and outpatient care.',
    address = '1200 Forbes Avenue',
    city = 'Pittsburgh',
    region = 'Pennsylvania',
    country = 'United States',
    time_zone = 'America/New_York'
WHERE id = 'hospital-001';

UPDATE hospitals
SET name = 'Foxbridge Community Hospital',
    description = 'A community hospital with primary care, diagnostic imaging, and rehabilitation services.',
    address = '650 East Broad Street',
    city = 'Columbus',
    region = 'Ohio',
    country = 'United States',
    time_zone = 'America/New_York'
WHERE id = 'hospital-002';

UPDATE hospitals
SET name = 'Alderwick Family Medical Center',
    description = 'A family medical center offering primary care, specialist referrals, and preventive services.',
    address = '1801 South Congress Avenue',
    city = 'Austin',
    region = 'Texas',
    country = 'United States',
    time_zone = 'America/Chicago'
WHERE id = 'hospital-003';

UPDATE specialists SET name = 'Dr. Elena Morris' WHERE id = 'specialist-001';
UPDATE specialists SET name = 'Dr. Jordan Ellis' WHERE id = 'specialist-002';
UPDATE specialists SET name = 'Dr. Priya Raman' WHERE id = 'specialist-003';
UPDATE specialists SET name = 'Dr. Samuel Ortiz' WHERE id = 'specialist-004';
UPDATE specialists SET name = 'Dr. Lila Chen' WHERE id = 'specialist-005';
UPDATE specialists SET name = 'Dr. Amara Okafor' WHERE id = 'specialist-006';
