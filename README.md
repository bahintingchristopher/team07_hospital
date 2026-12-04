# Team 07 Hospital

A patient-facing web portal for a hospital network. Patients can find healthcare professionals by specialty, book appointments, and request medicine delivery. Doctors and administrators have role-based access, including an administrator review workflow for doctor registrations.

Live app: https://team07-hospital-tau.vercel.app

## Team Members

- Christopher T. Bahinting
- Laura Jocelyne Grajeda
- Moises Pleytez

## Tech Stack

- Next.js (App Router) and TypeScript
- Auth.js v5 (password sign-in; optional Google, GitHub, and Facebook providers)
- Neon PostgreSQL
- Vercel deployment
- Vitest for unit tests

## Features

### Accounts and Roles

- Users can register at `/signup` and sign in at `/login`.
- Users choose their role during registration.
- Doctor registrations start as pending. Administrators review them at `/admin/doctor-approvals`, where they can approve, reject, or reopen an application. Decisions are recorded in `doctor_application_reviews`.
- Appointment booking is available to signed-in patient accounts, including accounts not yet linked to a patient record. Medicine delivery requires a linked patient record.

### Specialists Directory

- `/specialists` lists healthcare professionals with their specialty and hospital.
- `/specialists/[id]` shows a specialist's profile.
- Patients can search by name or specialty.

### Appointments

- Patients can view doctor availability and book an appointment.
- Availability comes from the `doctors` and `time_slots` tables; bookings are stored in the `bookings` table.
- Appointment history is scoped to the signed-in user's role.

### Medicine Delivery

- Signed-in patients can request medicine delivery and track their requests at `/delivery-tracking`.
- Delivery requests and their items are saved to the database together in one transaction.
- Patients can only view their own delivery requests.

## API Notes

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/api/specialists` | List specialists | Public |
| GET | `/api/specialists/[id]` | Get one specialist | Public |
| GET | `/api/appointments/availability` | List available slots for a specialist and date | Public |
| GET | `/api/appointments` | List the signed-in patient's appointments | Signed-in patient |
| POST | `/api/appointments` | Book an available appointment slot | Signed-in patient |
| DELETE | `/api/appointments/[id]` | Cancel a future confirmed appointment | Owner patient only |
| GET | `/api/delivery-requests` | List delivery requests | Signed-in patient |
| POST | `/api/delivery-requests` | Create a delivery request | Signed-in patient |
| GET | `/api/delivery-requests/[id]` | Get one delivery request by ID or reference code | Owner patient only |

Appointment booking requires an `Idempotency-Key` header. The API returns `409` if the chosen slot is no longer available or the booking cannot be cancelled. A successful booking is confirmed immediately; canceled slots become available again.

Delivery request responses:

- `400` for invalid input
- `401` if no patient is signed in
- `403` if the request belongs to another patient
- `404` if the request does not exist
- `500` for an unexpected server or database error

## Getting Started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Database Setup

The app uses the Neon PostgreSQL database connected to the Vercel project. Configure `DATABASE_URL` in the Vercel project's Development, Preview, and Production environments. Never commit or share the connection string.

For local development, link the repository to the Vercel project and pull its environment variables:

```bash
npx vercel link
npx vercel env pull .env.local
```

`.env*` files are ignored by Git. Auth.js also requires `AUTH_SECRET`. Generate a random value for local development and keep it in `.env.local`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Then initialize the schema and load the fictional sample data:

```bash
npm run db:migrate
npm run db:seed
npm run db:prisma:seed
npm run dev
```

The migration command is safe to rerun and records applied files in `schema_migrations`. `db:seed` loads the synthetic hospitals and specialists; `db:prisma:seed` creates doctor availability for the next 14 days. Both seed commands are safe to rerun. Run them only against a development database. All seed data is fictional. Never seed production with real patient records.

### Creating the First Administrator

There is no public way to create an administrator. Create and verify a trusted account, then run this once in the Neon SQL Editor, replacing the example email. Confirm that exactly one row was updated:

```sql
UPDATE users
SET role = 'admin'
WHERE lower(email) = lower('admin@example.com')
  AND role = 'patient'
  AND patient_id IS NULL
  AND specialist_id IS NULL;
```

Only an authorized database administrator should run this query.

## Testing

```bash
npx vitest run
npm run lint
npx tsc --noEmit
```

Unit tests use mocked database queries and do not connect to a real database.

## Deployment

The app deploys to Vercel from the `master` branch. Set `DATABASE_URL` and `AUTH_SECRET` in the Vercel project settings, and apply migrations to the production database before serving the app.

## Known Issues and Opportunities

- Online payment for medicine orders is not implemented.
- Automated tests use mocks; database queries have not been covered by integration tests against a real database.
- Appointment and delivery notifications (email or SMS) are not implemented.
- If stock runs out while a delivery request is being saved, the API returns a generic `500` error instead of a specific stock message.
