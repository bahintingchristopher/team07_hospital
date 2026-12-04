// app/appointments/new/page.tsx

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import AppointmentForm from "../../../components/appointments/AppointmentForm";
import { ButtonStyles } from "../../../components/ui/Button";
import { NewAppointmentSkeleton } from "../../../components/ui/Skeletons";
import { getPatientBookingAccess } from "../../../lib/auth/session";
import { bookingPagePath, loginRedirectPath } from "../../../lib/booking/checkout";
import {
  createInitialBookingFormValues,
  isValidIsoDate,
} from "../../../lib/booking/schema";
import { getSpecialistById, getSpecialists } from "../../../lib/specialists";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description:
    "Select a specialist, date, and available time slot to schedule your hospital visit.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Book an Appointment | Team 07 Hospital",
    description:
      "Select a specialist, date, and available time slot to schedule your hospital visit.",
    url: "/appointments/new",
    siteName: "Team 07 Hospital",
    type: "website",
  },
};

interface NewAppointmentPageProps {
  searchParams: Promise<{
    specialistId?: string | string[];
    date?: string | string[];
    slotId?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

async function AppointmentBooking({ searchParams }: NewAppointmentPageProps) {
  const query = await searchParams;
  const specialistId = firstValue(query.specialistId);
  const date = firstValue(query.date);
  const slotId = firstValue(query.slotId);

  // Issue #4: visitors sign in first, then Login brings them back to this page.
  const access = await getPatientBookingAccess();

  if (access.kind === "signed-out") {
    redirect(loginRedirectPath(bookingPagePath({ specialistId, date, slotId })));
  }

  if (access.kind === "not-patient") {
    return (
      <div
        role="alert"
        className="mt-6 grid justify-items-start gap-3 rounded-(--radius-control) border border-(--color-border) bg-(--color-surface) p-5 text-(--color-text)"
      >
        <p className="m-0 font-semibold">
          Appointment booking is available to patient accounts only. You are
          signed in with an account that does not have patient access.
        </p>
        <Link
          href="/account"
          className="font-bold text-(--color-primary) underline underline-offset-4"
        >
          Go to My account to sign out
        </Link>
      </div>
    );
  }

  const session = access.session;
  const specialist = specialistId ? await getSpecialistById(specialistId) : null;

  // No specialist yet: choose one here, so booking works from this page alone.
  if (!specialist) {
    const specialists = await getSpecialists();

    return (
      <>
        <p className="new-appointment-page__description">
          {specialistId
            ? "We could not find that specialist. Choose one of our specialists to see their available times."
            : "Choose a specialist to see their available appointment times."}
        </p>

        <ul className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-2">
          {specialists.map((option) => (
            <li key={option.id}>
              <Link
                href={bookingPagePath({ specialistId: option.id })}
                className="block rounded-(--radius-control) border border-(--color-border) bg-(--color-surface) p-4 text-(--color-text) no-underline transition-colors hover:border-(--color-primary) hover:bg-(--color-primary-soft) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) motion-reduce:transition-none"
              >
                <span className="block font-bold">{option.name}</span>
                <span className="block text-sm text-(--color-muted)">
                  {option.specialty}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    );
  }

  const today = todayIso();

  return (
    <>
      <p className="new-appointment-page__description">
        {`Choose a time with ${specialist.name}, check your details, and confirm your booking.`}
      </p>

      <div className="mt-6">
        <AppointmentForm
          hospitalId={specialist.hospitalId}
          specialistId={specialist.id}
          specialistName={specialist.name}
          minDate={today}
          initialDate={isValidIsoDate(date) && date >= today ? date : today}
          initialSlotId={slotId}
          initialValues={createInitialBookingFormValues({
            name: session.name,
            email: session.email,
            phone: null,
          })}
        />
      </div>
    </>
  );
}

export default function NewAppointmentPage({
  searchParams,
}: NewAppointmentPageProps) {
  return (
    <>
      <div className="new-appointment-page">
        <section aria-labelledby="new-appointment-title">
          <header className="new-appointment-page__header">
            <p className="new-appointment-page__eyebrow">Patient services</p>
            <h1 id="new-appointment-title">Book an appointment</h1>

            <Suspense fallback={<NewAppointmentSkeleton />}>
              <AppointmentBooking searchParams={searchParams} />
            </Suspense>
          </header>
        </section>
      </div>

      <ButtonStyles />

      <style>{`
        .new-appointment-page {
          width: min(900px, calc(100% - 2rem));
          margin-inline: auto;
          padding-block: clamp(1.5rem, 5vw, 3.5rem);
        }

        .new-appointment-page__header {
          margin-bottom: 1.5rem;
        }

        .new-appointment-page__eyebrow {
          margin: 0 0 0.65rem;
          color: var(--color-primary);
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          text-transform: uppercase;
        }

        .new-appointment-page__header h1 {
          margin: 0;
        }

        .new-appointment-page__description {
          max-width: 680px;
          margin: 0.75rem 0 0;
          color: var(--color-muted);
          line-height: 1.7;
        }

        @media (max-width: 600px) {
          .new-appointment-page {
            width: calc(100% - 1.25rem);
            padding-block: 1.25rem 2rem;
          }
        }
      `}</style>
    </>
  );
}
