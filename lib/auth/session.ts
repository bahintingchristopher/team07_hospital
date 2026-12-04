import "server-only";

import { getCurrentUser } from "./current-user";

export interface PatientSession {
  subjectId: string;
  patientId: string;
  name: string | null;
  email: string | null;
}

export interface PatientBookingSession {
  subjectId: string;
  name: string | null;
  email: string | null;
}

export type PatientBookingAccess =
  | { kind: "signed-out" }
  | { kind: "not-patient" }
  | { kind: "patient"; session: PatientBookingSession };

export async function getPatientBookingAccess(): Promise<PatientBookingAccess> {
  const user = await getCurrentUser();

  if (!user) {
    return { kind: "signed-out" };
  }

  if (user.role !== "patient") {
    return { kind: "not-patient" };
  }

  return {
    kind: "patient",
    session: {
      subjectId: user.id,
      name: user.name,
      email: user.email,
    },
  };
}

export async function getSignedInPatientSession(): Promise<PatientSession | null> {
  const user = await getCurrentUser();

  if (!user || user.role !== "patient" || !user.patientId) {
    return null;
  }

  return {
    subjectId: user.id,
    patientId: user.patientId,
    name: user.name,
    email: user.email,
  };
}
