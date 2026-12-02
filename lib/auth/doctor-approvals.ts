import "server-only";

import { getDb } from "../db";
import { requireRole } from "./authorization";

const APPROVALS_PATH = "/admin/doctor-approvals";

export interface DoctorApplication {
  id: string;
  name: string;
  email: string;
  createdAt: Date | string;
}

export interface AvailableSpecialist {
  id: string;
  name: string;
  specialty: string;
  hospitalName: string;
}

export interface DoctorApprovalData {
  pendingApplications: DoctorApplication[];
  rejectedApplications: DoctorApplication[];
  availableSpecialists: AvailableSpecialist[];
}

export type ApprovalMutationResult =
  | "updated"
  | "application-unavailable"
  | "specialist-already-assigned";

interface DoctorApplicationRow {
  id: string;
  name: string;
  email: string;
  created_at: Date | string;
}

interface AvailableSpecialistRow {
  id: string;
  name: string;
  specialty: string;
  hospital_name: string;
}

interface MutationRow {
  user_id: string;
}

function mapApplication(row: DoctorApplicationRow): DoctorApplication {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at,
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

export async function getDoctorApprovalData(): Promise<DoctorApprovalData> {
  await requireRole(["admin"], APPROVALS_PATH);

  const [pendingRows, rejectedRows, specialistRows] = await Promise.all([
    getDb().query<DoctorApplicationRow>(
      `SELECT id, name, email, created_at
       FROM users
       WHERE role = 'pending_doctor'
       ORDER BY created_at, id`,
    ),
    getDb().query<DoctorApplicationRow>(
      `SELECT id, name, email, created_at
       FROM users
       WHERE role = 'rejected_doctor'
       ORDER BY created_at, id`,
    ),
    getDb().query<AvailableSpecialistRow>(
      `SELECT s.id, s.name, s.specialty, h.name AS hospital_name
       FROM specialists s
       JOIN hospitals h ON h.id = s.hospital_id
       WHERE NOT EXISTS (
         SELECT 1 FROM users u WHERE u.specialist_id = s.id
       )
       ORDER BY s.name, s.id`,
    ),
  ]);

  return {
    pendingApplications: pendingRows.map(mapApplication),
    rejectedApplications: rejectedRows.map(mapApplication),
    availableSpecialists: specialistRows.map((row) => ({
      id: row.id,
      name: row.name,
      specialty: row.specialty,
      hospitalName: row.hospital_name,
    })),
  };
}

export async function approveDoctorApplication(
  applicationId: string,
  specialistId: string,
): Promise<ApprovalMutationResult> {
  const reviewer = await requireRole(["admin"], APPROVALS_PATH);

  try {
    const rows = await getDb().query<MutationRow>(
      `WITH updated AS (
         UPDATE users
         SET role = 'doctor', specialist_id = $2
         WHERE id = $1
           AND role = 'pending_doctor'
           AND patient_id IS NULL
           AND specialist_id IS NULL
           AND EXISTS (SELECT 1 FROM specialists WHERE id = $2)
         RETURNING id
       )
       INSERT INTO doctor_application_reviews
         (user_id, reviewer_user_id, decision, specialist_id)
       SELECT id, $3, 'approved', $2 FROM updated
       RETURNING user_id`,
      [applicationId, specialistId, reviewer.id],
    );

    return rows.length > 0 ? "updated" : "application-unavailable";
  } catch (error) {
    if (isUniqueViolation(error)) {
      return "specialist-already-assigned";
    }

    throw error;
  }
}

export async function rejectDoctorApplication(
  applicationId: string,
): Promise<ApprovalMutationResult> {
  const reviewer = await requireRole(["admin"], APPROVALS_PATH);
  const rows = await getDb().query<MutationRow>(
    `WITH updated AS (
       UPDATE users
       SET role = 'rejected_doctor'
       WHERE id = $1
         AND role = 'pending_doctor'
         AND patient_id IS NULL
         AND specialist_id IS NULL
       RETURNING id
     )
     INSERT INTO doctor_application_reviews
       (user_id, reviewer_user_id, decision)
     SELECT id, $2, 'rejected' FROM updated
     RETURNING user_id`,
    [applicationId, reviewer.id],
  );

  return rows.length > 0 ? "updated" : "application-unavailable";
}

export async function reopenDoctorApplication(
  applicationId: string,
): Promise<ApprovalMutationResult> {
  const reviewer = await requireRole(["admin"], APPROVALS_PATH);
  const rows = await getDb().query<MutationRow>(
    `WITH updated AS (
       UPDATE users
       SET role = 'pending_doctor'
       WHERE id = $1
         AND role = 'rejected_doctor'
         AND patient_id IS NULL
         AND specialist_id IS NULL
       RETURNING id
     )
     INSERT INTO doctor_application_reviews
       (user_id, reviewer_user_id, decision)
     SELECT id, $2, 'reopened' FROM updated
     RETURNING user_id`,
    [applicationId, reviewer.id],
  );

  return rows.length > 0 ? "updated" : "application-unavailable";
}
