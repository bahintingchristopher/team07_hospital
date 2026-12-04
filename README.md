# Team 07 Hospital

A patient-facing web portal for a hospital network. Patients can find healthcare professionals by specialty, book appointments, and request medicine delivery. Doctors and administrators have role-based access, including an administrator review workflow for doctor registrations.

## Product Demo

[Open the live product demo](https://team07-hospital-tau.vercel.app)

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

### Hospitals

- The main navigation includes a Hospitals link on desktop and mobile.
- `/hospitals` displays hospital names, descriptions, and addresses from the database, with links to specialists and appointments.
- The directory adapts to mobile screens and provides loading and empty states.

### Accounts and Roles

- Users can register at `/signup` and sign in at `/login`.
- Users choose their role during registration.
- Doctor registrations start as pending. Administrators review them at `/admin/doctor-approvals`, where they can approve, reject, or reopen an application. Decisions are recorded in `doctor_application_reviews`.
- Appointment booking is available to signed-in patient accounts, including accounts not yet linked to a patient record. Medicine delivery requires a linked patient record.

### Specialists Directory

- `/specialists` lists healthcare professionals with their specialty and hospital.
- `/specialists/[id]` shows a specialist's profile.
- Patients can search by name or specialty.

### Medicine Catalog

- `/medicines` reads medicine details, prices, prescription requirements, and stock levels from the `medicines` database table.
- The catalog supports filtering by hospital, category, availability, and search text.

### Appointments

- Patients can view doctor availability and book an appointment.
- Availability comes from the `doctors` and `time_slots` tables; bookings are stored in the `bookings` table.
- Appointment history is scoped to the signed-in user's role.

### Medicine Delivery

- Signed-in patients can request medicine delivery and track their requests at `/delivery-tracking`.
- Delivery requests and their items are saved to the database together in one transaction.
- Patients can only view their own delivery requests.

## API Route Documentation

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET, POST | `/api/auth/[...nextauth]` | Auth.js session, sign-in, sign-out, and configured provider handlers | Auth.js |
| POST | `/api/auth/signin` | Sign in with email and password | Public |
| POST | `/api/auth/signup` | Create a patient or doctor account | Public |
| GET | `/api/specialists` | Search specialists; accepts `q` and `specialty` | Public |
| GET | `/api/specialists/[id]` | Get a specialist with hospital details | Public |
| GET | `/api/medicines` | List/filter database catalog records; accepts `hospitalId`, `category`, `q`, and `availableOnly=true` | Public |
| GET | `/api/appointments/availability` | List available slots for `hospitalId`, `specialistId`, and `date` | Public |
| GET | `/api/doctors/[id]/availability` | Get a doctor's availability for an optional `from`/`to` range | Signed-in patient |
| GET | `/api/appointments` | List the signed-in patient's appointment history | Signed-in patient |
| POST | `/api/appointments` | Book an available appointment slot | Signed-in patient |
| DELETE | `/api/appointments/[id]` | Cancel an eligible future appointment | Owner patient only |
| GET | `/api/delivery-requests` | List the signed-in patient's delivery requests | Patient with a linked patient record |
| POST | `/api/delivery-requests` | Create a medicine delivery request | Patient with a linked patient record |
| GET | `/api/delivery-requests/[id]` | Get a request by ID or reference code | Owner patient only |
| GET, POST | `/api/patients` | Patient listing/creation; currently returns `501 Not Implemented` | Not implemented |

### Request and response notes

- Sign-in accepts JSON with `email` and `password`. Sign-up accepts `name`, `email`, `password`, `confirmPassword`, and `role` (`patient` or `doctor`). Doctor accounts begin in pending approval.
- Specialist search accepts optional `q` and `specialty` query parameters. Medicine filters accept optional `hospitalId`, `category`, and `q`; `availableOnly=true` filters to in-stock database entries.
- Public appointment availability requires all three query parameters: `hospitalId`, `specialistId`, and `date` (`YYYY-MM-DD`). Doctor availability defaults to today through 13 days later and limits the requested range.
- Appointment booking accepts `hospitalId`, `specialistId`, `date` (`YYYY-MM-DD`), `slotId`, `contactName`, and `contactEmail`; `contactPhone` and `reason` are optional. Send an `Idempotency-Key` header to make retries safe. A new booking returns `201`, a replay returns `200`, invalid input returns `400`, and an unavailable slot returns `409`.
- A delivery request accepts `deliveryAddress`, `contactPhone`, and at least one `items` entry (`medicineId`, `quantity`); `hospitalId` and `notes` are optional. Creation returns `201`. Requests are scoped to the signed-in patient's linked patient record.
- Common error statuses are `400` for invalid input, `401` for missing authentication, `403` for insufficient role or ownership, and `404` for missing records. The delivery creation endpoint can return `500` for an unexpected persistence failure.
- Application data routes return JSON. The Auth.js catch-all follows Auth.js response and redirect behavior. The patient endpoints are stubs and return `501`.

## Getting Started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Database Setup

The app uses Neon PostgreSQL. Copy `env.example` to `.env.local` for local development and set:

- `DATABASE_URL` to the pooled Neon connection string used by the app at runtime.
- `DATABASE_URL_UNPOOLED` to the direct connection string used by migration and Prisma seed commands.
- `AUTH_SECRET` to a unique random secret for Auth.js.

Configure the same values in the Vercel project's Development, Preview, and Production environments as needed. Never commit or share connection strings or secrets.

For local development, link the repository to the Vercel project and pull its environment variables:

```bash
npx vercel link
npx vercel env pull .env.local
```

`.env*` files are ignored by Git. Generate a random Auth.js secret for local development and keep it in `.env.local`:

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

The migration command is safe to rerun and records applied files in `schema_migrations`. It creates the medicine catalog table and inserts its initial fictional sample catalog. `db:seed` loads synthetic hospitals and specialists; `db:prisma:seed` creates doctor availability for the next 14 days. Both seed commands are safe to rerun. Run them only against a development database. All seed data is fictional. Never seed production with real patient records.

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

The app deploys to Vercel from the `master` branch. Configure `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and `AUTH_SECRET` in the Vercel project settings. Apply database migrations to the target database before deploying code that depends on them. Vercel builds the app with `npm run build` (`prisma generate && next build`). Do not run development seed scripts against production.

## Known Issues and Opportunities

- Hospital and specialist seed records are fictional demonstration data. Replace them with verified location and provider information before production use.
- The medicine catalog is database-backed but contains fictional sample records. An administrator interface for catalog CRUD and automatic stock adjustments after delivery requests are not implemented.
- `/api/patients` is a stub and currently returns `501 Not Implemented`.
- Online payment for medicine requests and appointment/delivery email or SMS notifications are not implemented.
- Automated tests mock database queries; there are no integration tests against a real database.
- If stock runs out while a delivery request is being saved, the API can return a generic `500` instead of a specific stock message.
- The current deployed `/hospitals` page returns `noindex, nofollow`; review whether that is intended and redeploy the metadata change when appropriate.
