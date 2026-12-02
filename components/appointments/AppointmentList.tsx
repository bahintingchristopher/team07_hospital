import type { AppointmentHistoryItem } from "../../lib/booking/history";
import AppointmentCard from "./AppointmentCard";

interface AppointmentListProps {
  appointments: AppointmentHistoryItem[];
}

export default function AppointmentList({
  appointments,
}: AppointmentListProps) {
  return (
    <section className="mt-5" aria-labelledby="appointment-history-title">
      <h2
        id="appointment-history-title"
        className="mb-4 text-2xl font-bold text-(--color-text)"
      >
        Appointment history
      </h2>
      {appointments.length === 0 ? (
        <div className="rounded-(--radius-section) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-section)">
          <p className="m-0 text-(--color-muted)">
            You do not have any appointment requests yet.
          </p>
        </div>
      ) : (
        <ul className="m-0 grid list-none gap-4 p-0">
          {appointments.map((appointment) => (
            <li key={appointment.requestId}>
              <AppointmentCard appointment={appointment} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
