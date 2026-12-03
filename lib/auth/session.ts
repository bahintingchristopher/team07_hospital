import "server-only";

import { getCurrentUser } from "./current-user";

export interface PatientSession {
  subjectId: string;
  patientId: string;
  name: string | null;
  email: string | null;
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
