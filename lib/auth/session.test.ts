import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AppUser } from "./users";
import {
  getPatientBookingAccess,
  getSignedInPatientSession,
} from "./session";

const { getCurrentUser } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("./current-user", () => ({ getCurrentUser }));

function user(overrides: Partial<AppUser> = {}): AppUser {
  return {
    id: "10000000-0000-4000-8000-000000000001",
    name: "Test Patient",
    email: "patient@example.com",
    role: "patient",
    patientId: null,
    specialistId: null,
    ...overrides,
  };
}

describe("patient session helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows a patient account without a linked patient record to book", async () => {
    getCurrentUser.mockResolvedValue(user());

    await expect(getPatientBookingAccess()).resolves.toEqual({
      kind: "patient",
      session: {
        subjectId: "10000000-0000-4000-8000-000000000001",
        name: "Test Patient",
        email: "patient@example.com",
      },
    });
  });

  it.each(["admin", "doctor", "pending_doctor"] as const)(
    "does not allow %s accounts to use patient booking",
    async (role) => {
      getCurrentUser.mockResolvedValue(user({ role }));

      await expect(getPatientBookingAccess()).resolves.toEqual({
        kind: "not-patient",
      });
    },
  );

  it("distinguishes a signed-out visitor from a non-patient user", async () => {
    getCurrentUser.mockResolvedValue(null);

    await expect(getPatientBookingAccess()).resolves.toEqual({
      kind: "signed-out",
    });
  });

  it("keeps the linked-patient requirement for services that need a patient record", async () => {
    getCurrentUser.mockResolvedValue(user());

    await expect(getSignedInPatientSession()).resolves.toBeNull();

    getCurrentUser.mockResolvedValue(user({ patientId: "patient-001" }));

    await expect(getSignedInPatientSession()).resolves.toMatchObject({
      patientId: "patient-001",
    });
  });
});
