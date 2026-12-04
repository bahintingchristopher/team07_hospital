// lib/booking/services.test.ts

import { describe, expect, it, vi } from "vitest";

import type { BookingIdentity, BookingRequestStatus } from "../types";
import {
  DatabaseBookingAvailabilityService,
  cancelPatientAppointment,
  submitBookingRequest,
  type BookingRequestRepository,
  type BookingServices,
} from "./services";

// Fake database pieces: the test only checks the booking rules of issue #4.
vi.mock("server-only", () => ({}));
vi.mock("../db", () => ({
  getDb: () => ({
    query: async (sql: string, params: unknown[] = []) => {
      if (sql.includes('SELECT id, "startsAt"::text AS starts_at')) {
        const from = new Date(String(params[1]));
        const to = new Date(String(params[2]));
        const slots = [];

        for (
          const date = new Date(from);
          date < to;
          date.setUTCDate(date.getUTCDate() + 1)
        ) {
          for (const time of ["09:00", "10:30", "13:30", "15:00"]) {
            const startsAt = `${date.toISOString().slice(0, 10)}T${time}:00.000Z`;
            if (new Date(startsAt) >= from && new Date(startsAt) < to) {
              const dateId = startsAt.slice(0, 10).replace(/-/g, "");
              const timeId = time.replace(":", "");
              slots.push({
                id: `10000000-0000-4000-8000-${dateId}${timeId}`,
                starts_at: startsAt,
              });
            }
          }
        }

        return slots;
      }

      if (sql.includes("FROM time_slots AS time_slot")) {
        return [{ status: "AVAILABLE", booking_status: null }];
      }

      return [];
    },
  }),
}));
vi.mock("../auth/booking-identity", () => ({
  getSessionBookingIdentity: async () => null,
}));
vi.mock("../patients", () => ({ getPatientById: async () => null }));
vi.mock("../hospitals-db", () => ({
  getHospitalById: async (id: string) =>
    id === "hospital-001" ? { id, name: "Green Valley Teaching Hospital" } : null,
  getHospitalTimeZone: async (id: string) =>
    id === "hospital-001" ? "UTC" : null,
}));
vi.mock("../specialists", () => ({
  getSpecialistById: async (id: string) =>
    id === "specialist-001"
      ? {
          id,
          name: "Dr. Elena Morris",
          specialty: "Dentistry",
          hospitalId: "hospital-001",
        }
      : null,
}));

const signedInUser: BookingIdentity = {
  subjectId: "user-001",
  patientId: null,
  profile: { name: "Ana Lopez", email: "ana@example.com", phone: null },
};

function createServices(identity: BookingIdentity | null) {
  const takenSlots = new Set<string>();
  const requests = new Map<
    string,
    {
      slotId: string;
      requesterSubjectId: string;
      startsAt: string;
      status: BookingRequestStatus;
    }
  >();
  const idempotencyKeys = new Map<
    string,
    { fingerprint: string; requestId: string }
  >();
  let created = 0;
  const createdStatuses: string[] = [];

  const repository: BookingRequestRepository = {
    async hasSlotRequest(slotId) {
      return takenSlots.has(slotId);
    },
    async lookupIdempotency(_requester, idempotencyKey, fingerprint) {
      const previous = idempotencyKeys.get(idempotencyKey);

      if (!previous) {
        return null;
      }

      if (previous.fingerprint !== fingerprint) {
        return { kind: "idempotency-conflict" };
      }

      const request = requests.get(previous.requestId);
      if (!request) {
        return null;
      }

      return {
        kind: "replayed",
        requestId: previous.requestId,
        status: request.status,
      };
    },
    async create(request, idempotencyKey, fingerprint) {
      // Same rule as the UNIQUE slot_id column in booking_requests.
      if (takenSlots.has(request.slot.id)) {
        return { kind: "slot-conflict" };
      }

      takenSlots.add(request.slot.id);
      created += 1;
      createdStatuses.push(request.status);
      const requestId = `request-${created}`;
      requests.set(requestId, {
        slotId: request.slot.id,
        requesterSubjectId:
          request.requester.kind === "authenticated"
            ? request.requester.subjectId
            : "",
        startsAt: request.slot.startsAt,
        status: request.status,
      });
      idempotencyKeys.set(idempotencyKey, { fingerprint, requestId });

      return { kind: "created", requestId };
    },
    async cancelConfirmedAppointment(requestId, requesterSubjectId, now) {
      const request = requests.get(requestId);

      if (!request || request.requesterSubjectId !== requesterSubjectId) {
        return "not-found";
      }

      if (
        request.status !== "confirmed" ||
        Date.parse(request.startsAt) <= now.getTime()
      ) {
        return "not-cancellable";
      }

      request.status = "cancelled";
      takenSlots.delete(request.slotId);
      return "cancelled";
    },
  };

  const services: BookingServices = {
    identityProvider: { getCurrentIdentity: async () => identity },
    availabilityService: new DatabaseBookingAvailabilityService(repository),
    repository,
    clock: { now: () => new Date("2026-12-08T12:00:00.000Z") },
  };

  return {
    services,
    createdCount: () => created,
    createdStatuses: () => createdStatuses,
  };
}

function bookingBody(date: string, time: string) {
  const dateId = date.replace(/-/g, "");
  return {
    hospitalId: "hospital-001",
    specialistId: "specialist-001",
    date,
    slotId: `10000000-0000-4000-8000-${dateId}${time}`,
    contactName: "Ana Lopez",
    contactEmail: "ana@example.com",
    contactPhone: "",
    reason: "",
  };
}

describe("submitBookingRequest (issue #4)", () => {
  it("asks visitors to sign in first", async () => {
    const { services, createdCount } = createServices(null);
    const result = await submitBookingRequest(
      bookingBody("2026-12-09", "0900"),
      crypto.randomUUID(),
      services,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(401);
    }
    expect(createdCount()).toBe(0);
  });

  it("books a free time once and rejects the same time again with alternatives", async () => {
    const { services, createdCount, createdStatuses } =
      createServices(signedInUser);
    const first = await submitBookingRequest(
      bookingBody("2026-12-09", "0900"),
      crypto.randomUUID(),
      services,
    );
    const second = await submitBookingRequest(
      bookingBody("2026-12-09", "0900"),
      crypto.randomUUID(),
      services,
    );

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.status).toBe(409);
      expect(second.alternatives?.map((slot) => slot.startTime)).toEqual([
        "10:30",
        "13:30",
        "15:00",
      ]);
    }
    expect(createdCount()).toBe(1);
    expect(createdStatuses()).toEqual(["confirmed"]);
  });

  it("replays the same idempotent booking without creating a second appointment", async () => {
    const { services, createdCount } = createServices(signedInUser);
    const key = crypto.randomUUID();
    const body = bookingBody("2026-12-09", "0900");

    const first = await submitBookingRequest(body, key, services);
    const replay = await submitBookingRequest(body, key, services);

    expect(first.ok).toBe(true);
    expect(replay).toMatchObject({
      ok: true,
      requestId: "request-1",
      replayed: true,
      status: "confirmed",
    });
    expect(createdCount()).toBe(1);
  });

  it("allows a new booking after the patient cancels a future appointment", async () => {
    const { services, createdCount } = createServices(signedInUser);
    const first = await submitBookingRequest(
      bookingBody("2026-12-09", "0900"),
      crypto.randomUUID(),
      services,
    );

    expect(first.ok).toBe(true);
    if (!first.ok) {
      return;
    }

    await expect(
      cancelPatientAppointment(
        first.requestId,
        signedInUser.subjectId,
        services.repository,
        services.clock,
      ),
    ).resolves.toEqual({ ok: true });

    const next = await submitBookingRequest(
      bookingBody("2026-12-09", "0900"),
      crypto.randomUUID(),
      services,
    );

    expect(next.ok).toBe(true);
    expect(createdCount()).toBe(2);
  });

  it("rejects a time that already passed and offers the next free times", async () => {
    const { services } = createServices(signedInUser);
    const result = await submitBookingRequest(
      bookingBody("2026-12-08", "0900"),
      crypto.randomUUID(),
      services,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(409);
      expect(
        result.alternatives?.map((slot) => `${slot.date} ${slot.startTime}`),
      ).toEqual(["2026-12-08 13:30", "2026-12-08 15:00", "2026-12-09 09:00"]);
    }
  });
});

describe("cancelPatientAppointment", () => {
  it("cancels a future confirmed appointment for its patient", async () => {
    const cancelConfirmedAppointment = vi.fn(async () => "cancelled" as const);
    const clock = { now: () => new Date("2026-12-08T12:00:00.000Z") };

    await expect(
      cancelPatientAppointment(
        "request-001",
        signedInUser.subjectId,
        { cancelConfirmedAppointment },
        clock,
      ),
    ).resolves.toEqual({ ok: true });

    expect(cancelConfirmedAppointment).toHaveBeenCalledWith(
      "request-001",
      signedInUser.subjectId,
      clock.now(),
    );
  });

  it("does not reveal appointments owned by another patient", async () => {
    const cancelConfirmedAppointment = vi.fn(async () => "not-found" as const);

    await expect(
      cancelPatientAppointment("request-other", signedInUser.subjectId, {
        cancelConfirmedAppointment,
      }),
    ).resolves.toEqual({
      ok: false,
      status: 404,
      message: "Appointment not found.",
    });
  });

  it("rejects appointments that are not future confirmed bookings", async () => {
    const cancelConfirmedAppointment = vi.fn(
      async () => "not-cancellable" as const,
    );

    await expect(
      cancelPatientAppointment("request-001", signedInUser.subjectId, {
        cancelConfirmedAppointment,
      }),
    ).resolves.toEqual({
      ok: false,
      status: 409,
      message: "Only future confirmed appointments can be cancelled.",
    });
  });
});
