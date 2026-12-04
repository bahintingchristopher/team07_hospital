DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'TimeSlotStatus'
      AND typnamespace = 'public'::regnamespace
  ) THEN
    CREATE TYPE "TimeSlotStatus" AS ENUM ('AVAILABLE', 'BOOKED', 'BLOCKED');
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'BookingStatus'
      AND typnamespace = 'public'::regnamespace
  ) THEN
    CREATE TYPE "BookingStatus" AS ENUM ('CONFIRMED', 'CANCELLED');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS "doctors" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "specialty" TEXT NOT NULL,
  "hospitalId" TEXT NOT NULL,
  CONSTRAINT "doctors_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "time_slots" (
  "id" TEXT NOT NULL,
  "doctorId" TEXT NOT NULL,
  "startsAt" TIMESTAMPTZ(6) NOT NULL,
  "durationMinutes" INTEGER NOT NULL DEFAULT 90,
  "status" "TimeSlotStatus" NOT NULL DEFAULT 'AVAILABLE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "time_slots_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "time_slots_doctorId_fkey"
    FOREIGN KEY ("doctorId") REFERENCES "doctors"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "bookings" (
  "id" TEXT NOT NULL,
  "timeSlotId" TEXT NOT NULL,
  "patientId" TEXT,
  "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "bookings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "bookings_timeSlotId_fkey"
    FOREIGN KEY ("timeSlotId") REFERENCES "time_slots"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "time_slots_doctorId_startsAt_idx"
  ON "time_slots"("doctorId", "startsAt");

CREATE UNIQUE INDEX IF NOT EXISTS "time_slots_doctorId_startsAt_key"
  ON "time_slots"("doctorId", "startsAt");

CREATE UNIQUE INDEX IF NOT EXISTS "bookings_timeSlotId_key"
  ON "bookings"("timeSlotId");
