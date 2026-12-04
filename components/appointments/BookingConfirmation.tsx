"use client";
// components/appointments/BookingConfirmation.tsx

import { useEffect, useRef } from "react";

import { formatSlotLabel } from "../../lib/booking/checkout";
import type { BookingSlot } from "../../lib/types";
import { ButtonLink } from "../ui/Button";

interface BookingConfirmationProps {
  requestId: string;
  slot: BookingSlot;
  specialistName: string;
  contactEmail: string;
  status: "confirmed" | "unresolved";
}

export default function BookingConfirmation({
  requestId,
  slot,
  specialistName,
  contactEmail,
  status,
}: BookingConfirmationProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Moves keyboard and screen reader focus to the result.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const details = [
    { label: "Doctor", value: specialistName },
    { label: "Date and time", value: formatSlotLabel(slot) },
    { label: "Contact email", value: contactEmail },
    {
      label: "Status",
      value: status === "confirmed" ? "Confirmed" : "Awaiting review",
    },
  ];

  return (
    <section
      aria-labelledby="booking-confirmation-title"
      className="rounded-(--radius-section) border border-(--color-primary) bg-(--color-surface) p-6 shadow-(--shadow-section) sm:p-8"
    >
      <h2
        id="booking-confirmation-title"
        ref={headingRef}
        tabIndex={-1}
        className="m-0 text-xl outline-none"
      >
        {status === "confirmed" ? "Appointment confirmed" : "Booking received"}
      </h2>

      <p className="mt-4 mb-1 text-sm text-(--color-muted)">
        Appointment reference
      </p>
      <p className="m-0 font-mono text-lg font-bold break-all text-(--color-primary)">
        {requestId}
      </p>
      <p className="mt-1 mb-0 text-sm text-(--color-muted)">
        Keep this reference to identify your appointment.
      </p>

      <dl className="mt-6 mb-0 grid gap-4">
        {details.map(({ label, value }) => (
          <div key={label} className="grid gap-1 sm:grid-cols-[9rem_1fr]">
            <dt className="font-semibold text-(--color-muted)">{label}</dt>
            <dd className="m-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href="/appointments" variant="primary" direction="back">
          Back to appointments
        </ButtonLink>
        <ButtonLink href="/specialists" variant="secondary">
          Browse specialists
        </ButtonLink>
      </div>
    </section>
  );
}
