"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { AppointmentCancellationResponse } from "../../lib/booking/checkout";

interface AppointmentCancellationButtonProps {
  appointmentId: string;
}

const buttonClassName =
  "min-h-11 cursor-pointer rounded-(--radius-control) border border-(--color-danger) bg-(--color-surface) px-4 py-2 font-bold text-(--color-danger) transition-colors hover:bg-red-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-danger) disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none";

export default function AppointmentCancellationButton({
  appointmentId,
}: AppointmentCancellationButtonProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [error, setError] = useState("");

  async function cancelAppointment() {
    setCancelling(true);
    setError("");

    try {
      const response = await fetch(
        `/api/appointments/${encodeURIComponent(appointmentId)}`,
        { method: "DELETE" },
      );
      const payload =
        (await response.json()) as AppointmentCancellationResponse;

      if (!response.ok || !payload.ok) {
        setError(
          payload.ok
            ? "We could not cancel this appointment. Please try again."
            : (payload.error ??
                "We could not cancel this appointment. Please try again."),
        );
        setCancelling(false);
        return;
      }

      setCancelled(true);
      setConfirming(false);
      router.refresh();
    } catch {
      setError("We could not cancel this appointment. Please try again.");
      setCancelling(false);
    }
  }

  if (cancelled) {
    return (
      <p role="status" className="m-0 text-sm font-semibold text-(--color-primary)">
        Appointment cancelled.
      </p>
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      {confirming ? (
        <>
          <p className="m-0 text-sm">
            Cancel this appointment? This cannot be undone.
          </p>
          <button
            type="button"
            className={buttonClassName}
            disabled={cancelling}
            onClick={() => void cancelAppointment()}
          >
            {cancelling ? "Cancelling…" : "Confirm cancellation"}
          </button>
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-(--radius-control) border border-(--color-border) bg-(--color-surface) px-4 py-2 font-bold text-(--color-text) disabled:cursor-not-allowed disabled:opacity-55"
            disabled={cancelling}
            onClick={() => setConfirming(false)}
          >
            Keep appointment
          </button>
        </>
      ) : (
        <button
          type="button"
          className={buttonClassName}
          onClick={() => setConfirming(true)}
        >
          Cancel appointment
        </button>
      )}
      {error ? (
        <p role="alert" className="m-0 w-full text-sm font-semibold text-(--color-danger)">
          {error}
        </p>
      ) : null}
    </div>
  );
}
