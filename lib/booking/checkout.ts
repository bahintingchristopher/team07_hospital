// lib/booking/checkout.ts

import type { BookingSlot } from "../types";

/** What GET /api/appointments/availability answers. */
export type AvailabilityResponse =
  | { ok: true; schedulingTimeZone: string; slots: BookingSlot[] }
  | {
      ok: false;
      errors: { fields?: Partial<Record<string, string>>; formError?: string };
    };

/** What POST /api/appointments answers. */
export type BookingSubmitResponse =
  | {
      ok: true;
      requestId: string;
      replayed: boolean;
      status: "confirmed" | "unresolved";
      message: string;
    }
  | {
      ok: false;
      errors: { fields?: Partial<Record<string, string>>; formError?: string };
      alternatives?: BookingSlot[];
    };

export type AppointmentCancellationResponse =
  | { ok: true }
  | { ok: false; error?: string };

const slotDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** For example: "Wednesday, December 9, 2026 at 09:00 UTC". */
export function formatSlotLabel(
  slot: Pick<BookingSlot, "date" | "startTime" | "timeZone">,
): string {
  const day = slotDateFormatter.format(new Date(`${slot.date}T00:00:00.000Z`));

  return `${day} at ${slot.startTime} ${slot.timeZone}`;
}

/** The booking page with the chosen specialist and time, so Login can bring the person back. */
export function bookingPagePath(query: {
  specialistId?: string;
  date?: string;
  slotId?: string;
}): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value) {
      params.set(key, value);
    }
  }

  const search = params.toString();

  return search ? `/appointments/new?${search}` : "/appointments/new";
}

export function loginRedirectPath(returnTo: string): string {
  return `/login?callbackUrl=${encodeURIComponent(returnTo)}`;
}
