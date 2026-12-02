import type { AppointmentHistoryItem } from "../../lib/booking/history";

interface AppointmentCardProps {
  appointment: AppointmentHistoryItem;
}

export default function AppointmentCard({ appointment }: AppointmentCardProps) {
  const status =
    appointment.status === "unresolved"
      ? "Awaiting review"
      : appointment.status;

  return (
    <article className="rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section)">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="m-0 text-xl font-bold text-(--color-text)">
            {appointment.specialistName}
          </h3>
          <p className="mb-0 mt-1 text-(--color-muted)">
            {appointment.specialty} · {appointment.hospitalName}
          </p>
        </div>
        <span className="rounded-full bg-(--color-primary-soft) px-3 py-1 text-sm font-semibold text-(--color-primary)">
          {status}
        </span>
      </div>
      <dl className="mb-0 mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-semibold text-(--color-muted)">
            Date and time
          </dt>
          <dd className="m-0 mt-1 text-(--color-text)">
            {appointment.date} at {appointment.startTime} {appointment.timeZone}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm font-semibold text-(--color-muted)">
            Reference
          </dt>
          <dd className="m-0 mt-1 break-all font-mono text-sm text-(--color-text)">
            {appointment.requestId}
          </dd>
        </div>
      </dl>
    </article>
  );
}
