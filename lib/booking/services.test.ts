// lib/booking/services.test.ts

import { describe, expect, it, vi } from "vitest";

import type { BookingIdentity } from "../types";
import {
  DatabaseBookingAvailabilityService,
  submitBookingRequest,
  type BookingRequestRepository,
  type BookingServices,
} from "./services";

// Fake database pieces: the test only checks the booking rules of issue #4.
vi.mock("server-only", () => ({}));
vi.mock("../db", () => ({ getDb: () => ({ query: async () => [] }) }));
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
  let created = 0;

  const repository: BookingRequestRepository = {
    async hasSlotRequest(slotId) {
      return takenSlots.has(slotId);
    },
    async lookupIdempotency() {
      return null;
    },
    async create(request) {
      // Same rule as the UNIQUE slot_id column in booking_requests.
      if (takenSlots.has(request.slot.id)) {
        return { kind: "slot-conflict" };
      }

      takenSlots.add(request.slot.id);
      created += 1;

      return { kind: "created", requestId: `request-${created}` };
    },
  };

  const services: BookingServices = {
    identityProvider: { getCurrentIdentity: async () => identity },
    availabilityService: new DatabaseBookingAvailabilityService(repository),
    repository,
    clock: { now: () => new Date("2026-12-08T12:00:00.000Z") },
  };

  return { services, createdCount: () => created };
}

function bookingBody(date: string, time: string) {
  return {
    hospitalId: "hospital-001",
    specialistId: "specialist-001",
    date,
    slotId: `demo-slot:hospital-001:specialist-001:${date}:${time}`,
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
    const { services, createdCount } = createServices(signedInUser);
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
