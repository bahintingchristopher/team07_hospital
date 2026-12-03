CREATE TABLE IF NOT EXISTS delivery_requests (
  id TEXT PRIMARY KEY,
  reference_code TEXT UNIQUE NOT NULL,
  patient_id TEXT NOT NULL,
  hospital_id TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'awaiting_confirmation',
  estimated_delivery TEXT NOT NULL DEFAULT 'Pending pharmacy review',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS delivery_requests_patient_id_idx ON delivery_requests (patient_id);

CREATE TABLE IF NOT EXISTS delivery_items (
  id TEXT PRIMARY KEY,
  delivery_request_id TEXT NOT NULL REFERENCES delivery_requests(id) ON DELETE CASCADE,
  medicine_id TEXT NOT NULL,
  medicine_name TEXT NOT NULL,
  strength TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DOUBLE PRECISION NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS delivery_items_request_id_idx ON delivery_items (delivery_request_id);
