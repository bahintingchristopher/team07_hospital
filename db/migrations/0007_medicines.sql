CREATE TABLE IF NOT EXISTS medicines (
  id TEXT PRIMARY KEY,
  hospital_id TEXT NOT NULL,
  name TEXT NOT NULL,
  generic_name TEXT NOT NULL,
  strength TEXT NOT NULL,
  form TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'Pain & Fever',
      'Antibiotics',
      'Allergy & Sinus',
      'Cardiovascular',
      'Respiratory',
      'Digestive Health'
    )
  ),
  description TEXT NOT NULL,
  price DOUBLE PRECISION NOT NULL CHECK (price >= 0),
  available BOOLEAN NOT NULL DEFAULT TRUE,
  stock_count INTEGER NOT NULL DEFAULT 0 CHECK (stock_count >= 0),
  rx_required BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS medicines_hospital_category_idx
  ON medicines (hospital_id, category);

INSERT INTO medicines (
  id, hospital_id, name, generic_name, strength, form, category,
  description, price, available, stock_count, rx_required
)
VALUES
  ('medicine-001', 'hospital-001', 'Amoxicillin', 'Amoxicillin Trihydrate', '500 mg', 'Oral Capsule', 'Antibiotics', 'Broad-spectrum penicillin antibiotic used to treat bacterial infections.', 14.5, TRUE, 42, TRUE),
  ('medicine-002', 'hospital-001', 'Acetaminophen Extra Strength', 'Paracetamol', '500 mg', 'Tablet', 'Pain & Fever', 'Relieves mild to moderate aches, headaches, and reduces fever.', 8.25, TRUE, 85, FALSE),
  ('medicine-003', 'hospital-001', 'Lisinopril', 'Lisinopril Dihydrate', '10 mg', 'Tablet', 'Cardiovascular', 'ACE inhibitor prescribed to manage high blood pressure and support heart health.', 18.0, TRUE, 27, TRUE),
  ('medicine-004', 'hospital-002', 'Albuterol Sulfate Inhaler', 'Salbutamol', '90 mcg/actuation', 'Metered-Dose Inhaler', 'Respiratory', 'Fast-acting bronchodilator for acute bronchospasm and asthma symptom relief.', 36.0, FALSE, 0, TRUE),
  ('medicine-005', 'hospital-002', 'Cetirizine Hydrochloride', 'Cetirizine', '10 mg', 'Tablet', 'Allergy & Sinus', '24-hour non-drowsy antihistamine for seasonal allergies, sneezing, and itching.', 11.75, TRUE, 64, FALSE),
  ('medicine-006', 'hospital-002', 'Omeprazole Delayed-Release', 'Omeprazole', '20 mg', 'Delayed-Release Capsule', 'Digestive Health', 'Proton pump inhibitor used to treat frequent heartburn and acid reflux.', 15.9, TRUE, 31, FALSE),
  ('medicine-007', 'hospital-003', 'Ibuprofen', 'Ibuprofen', '400 mg', 'Coated Tablet', 'Pain & Fever', 'Nonsteroidal anti-inflammatory drug (NSAID) for inflammation, pain, and fever.', 9.5, TRUE, 50, FALSE),
  ('medicine-008', 'hospital-003', 'Azithromycin Z-Pak', 'Azithromycin Dihydrate', '250 mg', 'Film-Coated Tablet', 'Antibiotics', 'Macrolide antibiotic course for respiratory and soft-tissue bacterial infections.', 24.0, FALSE, 0, TRUE)
ON CONFLICT (id) DO NOTHING;
