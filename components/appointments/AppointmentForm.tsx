"use client";
// components/appointments/AppointmentForm.tsx

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import {
  bookingPagePath,
  formatSlotLabel,
  loginRedirectPath,
  type AvailabilityResponse,
  type BookingSubmitResponse,
} from "../../lib/booking/checkout";
import type { BookingFormValues } from "../../lib/booking/schema";
import type { BookingSlot } from "../../lib/types";
import Input from "../ui/Input";
import { BookingSlotsSkeleton } from "../ui/Skeletons";
import BookingConfirmation from "./BookingConfirmation";

interface AppointmentFormProps {
  hospitalId: string;
  specialistId: string;
  specialistName: string;
  minDate: string;
  initialDate: string;
  initialSlotId: string;
  initialValues: BookingFormValues;
}

type SlotsState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; slots: BookingSlot[] };

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "error"; message: string; alternatives: BookingSlot[] };

interface ContactDetails {
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  reason: string;
}

interface BookedResult {
  requestId: string;
  slot: BookingSlot;
  contactEmail: string;
  status: "confirmed" | "unresolved";
}

const LOAD_ERROR = "We could not load the available times. Please try again.";
const SUBMIT_ERROR = "We could not book this time. Please try again.";

const buttonBase =
  "min-h-11 cursor-pointer rounded-(--radius-control) border px-4 py-2 font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none";
const primaryButton = `${buttonBase} border-(--color-primary) bg-(--color-primary) text-white hover:opacity-90`;
const secondaryButton = `${buttonBase} border-(--color-border) bg-(--color-surface) text-(--color-text) hover:border-(--color-primary) hover:bg-(--color-primary-soft)`;
const selectedSlotButton = `${buttonBase} border-(--color-primary) bg-(--color-primary) text-white`;

function readText(data: FormData, key: string): string {
  const value = data.get(key);

  return typeof value === "string" ? value.trim() : "";
}

/**
 * Booking form for signed-in patients.
 * Times come from GET /api/appointments/availability and the booking is saved by
 * POST /api/appointments (booking_requests table), which blocks double-booking.
 */
export default function AppointmentForm({
  hospitalId,
  specialistId,
  specialistName,
  minDate,
  initialDate,
  initialSlotId,
  initialValues,
}: AppointmentFormProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const idempotencyKeyRef = useRef("");
  // A time to select after the times load (from the specialist page or an alternative).
  const pendingSlotIdRef = useRef(initialSlotId);

  const [date, setDate] = useState(initialDate);
  const [reloadKey, setReloadKey] = useState(0);
  const [slotsState, setSlotsState] = useState<SlotsState>({ kind: "loading" });
  const [selectedSlot, setSelectedSlot] = useState<BookingSlot | null>(null);
  const [contact, setContact] = useState<ContactDetails | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>(
    {},
  );
  const [submitState, setSubmitState] = useState<SubmitState>({ kind: "idle" });
  const [booked, setBooked] = useState<BookedResult | null>(null);

  const isSubmitting = submitState.kind === "submitting";

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ hospitalId, specialistId, date });

    async function loadSlots() {
      try {
        const response = await fetch(
          `/api/appointments/availability?${params.toString()}`,
          { signal: controller.signal, cache: "no-store" },
        );
        const payload = (await response.json()) as AvailabilityResponse;

        if (!payload.ok) {
          setSlotsState({
            kind: "error",
            message:
              payload.errors.formError ??
              Object.values(payload.errors.fields ?? {})[0] ??
              LOAD_ERROR,
          });
          return;
        }

        const wantedSlotId = pendingSlotIdRef.current;
        pendingSlotIdRef.current = "";
        setSlotsState({ kind: "ready", slots: payload.slots });

        if (wantedSlotId) {
          setSelectedSlot(
            payload.slots.find((slot) => slot.id === wantedSlotId) ?? null,
          );
        }
      } catch {
        if (controller.signal.aborted) {
          return;
        }

        setSlotsState({ kind: "error", message: LOAD_ERROR });
      }
    }

    void loadSlots();

    return () => controller.abort();
  }, [hospitalId, specialistId, date, reloadKey]);

  function changeDate(value: string) {
    if (!value || value === date) {
      return;
    }

    setSelectedSlot(null);
    setSlotsState({ kind: "loading" });
    setDate(value);
  }

  function reloadSlots() {
    setSlotsState({ kind: "loading" });
    setReloadKey((value) => value + 1);
  }

  function openReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedSlot) {
      return;
    }

    const data = new FormData(event.currentTarget);

    setContact({
      contactName: readText(data, "contactName"),
      contactEmail: readText(data, "contactEmail"),
      contactPhone: readText(data, "contactPhone"),
      reason: readText(data, "reason"),
    });
    setFieldErrors({});
    setSubmitState({ kind: "idle" });
    // One key per review: a retry of the same booking can never create a second one.
    idempotencyKeyRef.current = crypto.randomUUID();
    dialogRef.current?.showModal();
  }

  function chooseAlternative(slot: BookingSlot) {
    idempotencyKeyRef.current = crypto.randomUUID();
    setSubmitState({ kind: "idle" });
    setSelectedSlot(slot);

    if (slot.date !== date) {
      pendingSlotIdRef.current = slot.id;
      setSlotsState({ kind: "loading" });
      setDate(slot.date);
    }
  }

  async function confirmBooking() {
    if (!selectedSlot || !contact) {
      return;
    }

    setSubmitState({ kind: "submitting" });

    let response: Response;
    let payload: BookingSubmitResponse;

    try {
      response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          hospitalId,
          specialistId,
          date: selectedSlot.date,
          slotId: selectedSlot.id,
          ...contact,
        }),
      });
      payload = (await response.json()) as BookingSubmitResponse;
    } catch {
      setSubmitState({ kind: "error", message: SUBMIT_ERROR, alternatives: [] });
      return;
    }

    // Not signed in (or the session ended): sign in and come back to this time.
    if (response.status === 401) {
      router.push(
        loginRedirectPath(
          bookingPagePath({
            specialistId,
            date: selectedSlot.date,
            slotId: selectedSlot.id,
          }),
        ),
      );
      return;
    }

    if (payload.ok) {
      dialogRef.current?.close();
      setBooked({
        requestId: payload.requestId,
        slot: selectedSlot,
        contactEmail: contact.contactEmail,
        status: payload.status,
      });
      return;
    }

    const fields = payload.errors.fields ?? {};

    setFieldErrors(fields);
    setSubmitState({
      kind: "error",
      message:
        payload.errors.formError ?? Object.values(fields)[0] ?? SUBMIT_ERROR,
      alternatives: payload.alternatives ?? [],
    });

    if (response.status === 409) {
      idempotencyKeyRef.current = crypto.randomUUID();

      // The time was taken: clear it and reload the list so it disappears.
      if (fields.slotId) {
        setSelectedSlot(null);
        reloadSlots();
      }
    }
  }

  if (booked) {
    return (
      <BookingConfirmation
        requestId={booked.requestId}
        slot={booked.slot}
        specialistName={specialistName}
        contactEmail={booked.contactEmail}
        status={booked.status}
      />
    );
  }

  return (
    <div className="grid gap-5">
      <form
        onSubmit={openReview}
        aria-labelledby="appointment-form-title"
        className="grid gap-6 rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section) sm:p-8"
      >
        <h2 id="appointment-form-title" className="m-0 text-xl">
          Book with {specialistName}
        </h2>

        <fieldset className="m-0 grid gap-3 border-0 p-0">
          <legend className="mb-2 p-0 font-bold">1. Choose a time</legend>

          <label htmlFor="booking-date" className="grid max-w-xs gap-1">
            <span className="font-semibold">Date</span>
            <input
              id="booking-date"
              type="date"
              value={date}
              min={minDate}
              onChange={(event) => changeDate(event.target.value)}
              className="min-h-11 rounded-(--radius-control) border border-(--color-border) bg-(--color-surface) px-3 py-2 text-(--color-text) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
            />
          </label>

          {slotsState.kind === "loading" ? <BookingSlotsSkeleton /> : null}

          {slotsState.kind === "error" ? (
            <div
              role="alert"
              className="grid justify-items-start gap-3 rounded-(--radius-control) border border-(--color-danger) bg-red-50 p-4 text-sm text-(--color-danger)"
            >
              <p className="m-0 font-semibold">{slotsState.message}</p>
              <button
                type="button"
                className={secondaryButton}
                onClick={reloadSlots}
              >
                Try again
              </button>
            </div>
          ) : null}

          {slotsState.kind === "ready" && slotsState.slots.length === 0 ? (
            <p className="m-0 rounded-(--radius-control) bg-(--color-background) p-4 text-sm text-(--color-muted)">
              No times are available on this date. Choose another date.
            </p>
          ) : null}

          {slotsState.kind === "ready" && slotsState.slots.length > 0 ? (
            <div
              role="group"
              aria-label="Available times"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {slotsState.slots.map((slot) => {
                const isSelected = slot.id === selectedSlot?.id;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    aria-pressed={isSelected}
                    className={isSelected ? selectedSlotButton : secondaryButton}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot.startTime} {slot.timeZone}
                  </button>
                );
              })}
            </div>
          ) : null}
        </fieldset>

        <fieldset className="m-0 grid gap-4 border-0 p-0">
          <legend className="mb-2 p-0 font-bold">2. Your details</legend>

          <Input
            id="booking-contact-name"
            name="contactName"
            label="Full name"
            autoComplete="name"
            required
            defaultValue={initialValues.contactName}
            errorMessage={fieldErrors.contactName}
          />
          <Input
            id="booking-contact-email"
            name="contactEmail"
            type="email"
            label="Email"
            autoComplete="email"
            required
            defaultValue={initialValues.contactEmail}
            errorMessage={fieldErrors.contactEmail}
          />
          <Input
            id="booking-contact-phone"
            name="contactPhone"
            type="tel"
            label="Phone (optional)"
            autoComplete="tel"
            defaultValue={initialValues.contactPhone}
            errorMessage={fieldErrors.contactPhone}
          />
          <Input
            id="booking-reason"
            name="reason"
            label="Reason for the visit (optional)"
            helpText="Up to 240 characters."
            defaultValue={initialValues.reason}
            errorMessage={fieldErrors.reason}
          />
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--color-border) pt-5">
          <p aria-live="polite" className="m-0 text-sm font-semibold">
            {selectedSlot
              ? `Selected: ${formatSlotLabel(selectedSlot)}`
              : "Select an available time to continue."}
          </p>
          <button type="submit" className={primaryButton} disabled={!selectedSlot}>
            Review booking
          </button>
        </div>
      </form>

      <dialog
        ref={dialogRef}
        aria-labelledby="booking-review-title"
        onCancel={(event) => {
          // Escape cannot close the window while the booking is being saved.
          if (isSubmitting) {
            event.preventDefault();
          }
        }}
        className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-6 text-(--color-text) shadow-(--shadow-section) backdrop:bg-black/50"
      >
        <h2 id="booking-review-title" className="m-0 text-xl">
          Confirm your appointment
        </h2>

        <dl className="mt-4 mb-0 grid gap-3">
          <div className="grid gap-1">
            <dt className="text-sm font-semibold text-(--color-muted)">Doctor</dt>
            <dd className="m-0">{specialistName}</dd>
          </div>
          <div className="grid gap-1">
            <dt className="text-sm font-semibold text-(--color-muted)">
              Date and time
            </dt>
            <dd className="m-0">
              {selectedSlot ? formatSlotLabel(selectedSlot) : "Choose a new time"}
            </dd>
          </div>
          {contact ? (
            <div className="grid gap-1">
              <dt className="text-sm font-semibold text-(--color-muted)">
                Contact
              </dt>
              <dd className="m-0 break-words">
                {contact.contactName} ({contact.contactEmail})
              </dd>
            </div>
          ) : null}
        </dl>

        {submitState.kind === "error" ? (
          <p
            role="alert"
            className="mt-4 mb-0 rounded-(--radius-control) border border-(--color-danger) bg-red-50 px-4 py-3 text-sm font-semibold text-(--color-danger)"
          >
            {submitState.message}
          </p>
        ) : null}

        {submitState.kind === "error" && submitState.alternatives.length > 0 ? (
          <section aria-labelledby="booking-alternatives-title" className="mt-4">
            <h3 id="booking-alternatives-title" className="m-0 text-base">
              Other available times with {specialistName}
            </h3>
            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
              {submitState.alternatives.map((slot) => (
                <li key={slot.id}>
                  <button
                    type="button"
                    className={`${secondaryButton} w-full text-left`}
                    onClick={() => chooseAlternative(slot)}
                  >
                    {formatSlotLabel(slot)}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            className={secondaryButton}
            disabled={isSubmitting}
            onClick={() => dialogRef.current?.close()}
          >
            Cancel
          </button>
          <button
            type="button"
            className={primaryButton}
            disabled={!selectedSlot || isSubmitting}
            onClick={confirmBooking}
          >
            {isSubmitting ? "Booking…" : "Confirm appointment"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
