import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AppUser } from "../auth/users";
import { getAppointmentHistory } from "./history";

const { currentUser, query } = vi.hoisted(() => ({
  currentUser: vi.fn(),
  query: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("../auth/current-user", () => ({
  getCurrentUser: currentUser,
}));
vi.mock("../db", () => ({
  getDb: () => ({ query }),
}));

interface TestHistoryRow {
  request_id: string;
  requester_subject_id: string | null;
  specialist_id: string;
  slot_date: string;
  slot_start_time: string;
  starts_at: string;
  time_zone: string;
  status: "unresolved" | "confirmed" | "cancelled";
  specialist_name: string;
  specialty: string;
  hospital_name: string;
}

const bookings: TestHistoryRow[] = [
  {
    request_id: "request-patient-own-doctor-a",
    requester_subject_id: "patient-001",
    specialist_id: "specialist-001",
    slot_date: "2026-12-09",
    slot_start_time: "09:00:00",
    starts_at: "2026-12-09T09:00:00.000Z",
    time_zone: "UTC",
    status: "unresolved",
    specialist_name: "Dr. Elena Morris",
    specialty: "Dentistry",
    hospital_name: "Green Valley Hospital",
  },
  {
    request_id: "request-patient-own-doctor-b",
    requester_subject_id: "patient-001",
    specialist_id: "specialist-002",
    slot_date: "2026-12-10",
    slot_start_time: "10:30:00",
    starts_at: "2026-12-10T10:30:00.000Z",
    time_zone: "UTC",
    status: "unresolved",
    specialist_name: "Dr. Alex Chen",
    specialty: "Cardiology",
    hospital_name: "Green Valley Hospital",
  },
  {
    request_id: "request-other-patient-doctor-a",
    requester_subject_id: "patient-002",
    specialist_id: "specialist-001",
    slot_date: "2026-12-11",
    slot_start_time: "13:30:00",
    starts_at: "2026-12-11T13:30:00.000Z",
    time_zone: "UTC",
    status: "unresolved",
    specialist_name: "Dr. Elena Morris",
    specialty: "Dentistry",
    hospital_name: "Green Valley Hospital",
  },
  {
    request_id: "request-other-patient-doctor-b",
    requester_subject_id: "patient-002",
    specialist_id: "specialist-002",
    slot_date: "2026-12-12",
    slot_start_time: "15:00:00",
    starts_at: "2026-12-12T15:00:00.000Z",
    time_zone: "UTC",
    status: "unresolved",
    specialist_name: "Dr. Alex Chen",
    specialty: "Cardiology",
    hospital_name: "Green Valley Hospital",
  },
  {
    request_id: "request-pending-doctor-own",
    requester_subject_id: "pending-doctor-001",
    specialist_id: "specialist-001",
    slot_date: "2026-12-13",
    slot_start_time: "09:00:00",
    starts_at: "2026-12-13T09:00:00.000Z",
    time_zone: "UTC",
    status: "unresolved",
    specialist_name: "Dr. Elena Morris",
    specialty: "Dentistry",
    hospital_name: "Green Valley Hospital",
  },
  {
    request_id: "request-rejected-doctor-own",
    requester_subject_id: "rejected-doctor-001",
    specialist_id: "specialist-002",
    slot_date: "2026-12-14",
    slot_start_time: "10:30:00",
    starts_at: "2026-12-14T10:30:00.000Z",
    time_zone: "UTC",
    status: "unresolved",
    specialist_name: "Dr. Alex Chen",
    specialty: "Cardiology",
    hospital_name: "Green Valley Hospital",
  },
  {
    request_id: "request-patient-confirmed",
    requester_subject_id: "patient-001",
    specialist_id: "specialist-001",
    slot_date: "2099-12-09",
    slot_start_time: "09:00:00",
    starts_at: "2099-12-09T09:00:00.000Z",
    time_zone: "UTC",
    status: "confirmed",
    specialist_name: "Dr. Elena Morris",
    specialty: "Dentistry",
    hospital_name: "Green Valley Hospital",
  },
];

function user(
  id: string,
  role: AppUser["role"],
  specialistId: string | null = null,
): AppUser {
  return {
    id,
    name: "Test User",
    email: "test@example.com",
    role,
    patientId: null,
    specialistId,
  };
}

describe("getAppointmentHistory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    query.mockImplementation(
      async (statement: string, parameters: string[] = []) => {
        if (statement.includes("br.requester_subject_id = $1")) {
          return bookings.filter(
            (booking) => booking.requester_subject_id === parameters[0],
          );
        }

        if (statement.includes("br.specialist_id = $1")) {
          return bookings.filter(
            (booking) => booking.specialist_id === parameters[0],
          );
        }

        return bookings;
      },
    );
  });

  it("returns only bookings made by the patient", async () => {
    currentUser.mockResolvedValue(user("patient-001", "patient"));

    const history = await getAppointmentHistory();

    expect(history.map((item) => item.requestId)).toEqual([
      "request-patient-own-doctor-a",
      "request-patient-own-doctor-b",
      "request-patient-confirmed",
    ]);
    expect(
      history.find((item) => item.requestId === "request-patient-confirmed")
        ?.canCancel,
    ).toBe(true);
    expect(query.mock.calls[0][0]).toContain("br.requester_subject_id = $1");
    expect(query.mock.calls[0][1]).toEqual(["patient-001"]);
  });

  it.each(["pending_doctor", "rejected_doctor"] as const)(
    "treats a %s as a patient for history access",
    async (role) => {
      const userId =
        role === "pending_doctor"
          ? "pending-doctor-001"
          : "rejected-doctor-001";
      const requestId =
        role === "pending_doctor"
          ? "request-pending-doctor-own"
          : "request-rejected-doctor-own";
      currentUser.mockResolvedValue(user(userId, role));

      const history = await getAppointmentHistory();

      expect(history.map((item) => item.requestId)).toEqual([requestId]);
      expect(query.mock.calls[0][0]).toContain("br.requester_subject_id = $1");
      expect(query.mock.calls[0][1]).toEqual([userId]);
    },
  );

  it("returns only bookings with the approved doctor's specialist", async () => {
    currentUser.mockResolvedValue(
      user("doctor-001", "doctor", "specialist-001"),
    );

    const history = await getAppointmentHistory();

    expect(history.map((item) => item.requestId)).toEqual([
      "request-patient-own-doctor-a",
      "request-other-patient-doctor-a",
      "request-pending-doctor-own",
      "request-patient-confirmed",
    ]);
    expect(
      history.find((item) => item.requestId === "request-patient-confirmed")
        ?.canCancel,
    ).toBe(false);
    expect(query.mock.calls[0][0]).toContain("WHERE br.specialist_id = $1");
    expect(query.mock.calls[0][1]).toEqual(["specialist-001"]);
  });

  it("returns all bookings for an admin", async () => {
    currentUser.mockResolvedValue(user("admin-001", "admin"));

    const history = await getAppointmentHistory();

    expect(history).toHaveLength(bookings.length);
    expect(query.mock.calls[0][0]).not.toContain("WHERE");
    expect(query.mock.calls[0][1]).toEqual([]);
  });

  it("returns no data for a guest without querying the database", async () => {
    currentUser.mockResolvedValue(null);

    await expect(getAppointmentHistory()).resolves.toEqual([]);
    expect(query).not.toHaveBeenCalled();
  });
});
