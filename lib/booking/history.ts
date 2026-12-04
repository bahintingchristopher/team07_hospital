import "server-only";

import { getCurrentUser } from "../auth/current-user";
import type { AppUser } from "../auth/users";
import { getDb } from "../db";
import type { BookingRequestStatus } from "../types";

export interface AppointmentHistoryItem {
  requestId: string;
  date: string;
  startTime: string;
  timeZone: string;
  status: BookingRequestStatus;
  specialistName: string;
  specialty: string;
  hospitalName: string;
  canCancel: boolean;
}

interface AppointmentHistoryRow {
  request_id: string;
  requester_subject_id: string | null;
  slot_date: string;
  slot_start_time: string;
  starts_at: string;
  time_zone: string;
  status: BookingRequestStatus;
  specialist_name: string;
  specialty: string;
  hospital_name: string;
}

const HISTORY_COLUMNS = `
  br.id AS request_id,
  br.requester_subject_id,
  br.slot_date::text AS slot_date,
  br.slot_start_time::text AS slot_start_time,
  br.starts_at::text AS starts_at,
  br.time_zone,
  br.status,
  s.name AS specialist_name,
  s.specialty,
  h.name AS hospital_name
`;

const HISTORY_FROM = `
  FROM booking_requests br
  JOIN specialists s ON s.id = br.specialist_id
  JOIN hospitals h ON h.id = br.hospital_id
`;

const HISTORY_ORDER = "ORDER BY br.submitted_at DESC, br.id DESC";

function historyQueryForUser(user: AppUser): {
  statement: string;
  parameters: string[];
} {
  switch (user.role) {
    case "admin":
      return {
        statement: `SELECT ${HISTORY_COLUMNS} ${HISTORY_FROM} ${HISTORY_ORDER}`,
        parameters: [],
      };
    case "doctor":
      if (!user.specialistId) {
        throw new Error(
          "Approved doctor account is missing its specialist link.",
        );
      }

      return {
        statement: `SELECT ${HISTORY_COLUMNS} ${HISTORY_FROM}
          WHERE br.specialist_id = $1
          ${HISTORY_ORDER}`,
        parameters: [user.specialistId],
      };
    case "patient":
    case "pending_doctor":
    case "rejected_doctor":
      return {
        statement: `SELECT ${HISTORY_COLUMNS} ${HISTORY_FROM}
          WHERE br.requester_kind = 'authenticated'
            AND br.requester_subject_id = $1
          ${HISTORY_ORDER}`,
        parameters: [user.id],
      };
  }
}

function mapHistoryRow(
  row: AppointmentHistoryRow,
  user: AppUser,
  now: number,
): AppointmentHistoryItem {
  return {
    requestId: row.request_id,
    date: row.slot_date,
    startTime: row.slot_start_time,
    timeZone: row.time_zone,
    status: row.status,
    specialistName: row.specialist_name,
    specialty: row.specialty,
    hospitalName: row.hospital_name,
    canCancel:
      user.role === "patient" &&
      row.requester_subject_id === user.id &&
      row.status === "confirmed" &&
      Date.parse(row.starts_at) > now,
  };
}

export async function getAppointmentHistory(): Promise<
  AppointmentHistoryItem[]
> {
  const user = await getCurrentUser();

  if (!user) {
    return [];
  }

  const { statement, parameters } = historyQueryForUser(user);
  const rows = await getDb().query<AppointmentHistoryRow>(
    statement,
    parameters,
  );
  const now = Date.now();

  return rows.map((row) => mapHistoryRow(row, user, now));
}
