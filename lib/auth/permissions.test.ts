import { describe, expect, it } from "vitest";

import { canAccessPatient, canAccessSpecialist } from "./permissions";

describe("rejected doctor permissions", () => {
  const rejectedDoctor = {
    role: "rejected_doctor" as const,
    patientId: null,
    specialistId: null,
  };

  it("does not grant access to patient records", () => {
    expect(canAccessPatient(rejectedDoctor, "patient-001")).toBe(false);
  });

  it("does not grant access to specialist records", () => {
    expect(canAccessSpecialist(rejectedDoctor, "specialist-001")).toBe(false);
  });
});
