"use server";

import { redirect } from "next/navigation";

import { isValidSpecialistId } from "../specialists";
import {
  approveDoctorApplication,
  rejectDoctorApplication,
  reopenDoctorApplication,
} from "./doctor-approvals";

const APPROVALS_PATH = "/admin/doctor-approvals";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formText(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  return typeof value === "string" ? value : null;
}

function finishAction(
  result: "updated" | "application-unavailable" | "specialist-already-assigned",
  success: string,
): never {
  if (result === "updated") {
    redirect(`${APPROVALS_PATH}?success=${success}`);
  }

  if (result === "specialist-already-assigned") {
    redirect(`${APPROVALS_PATH}?error=SpecialistAlreadyAssigned`);
  }

  redirect(`${APPROVALS_PATH}?error=ApplicationUnavailable`);
}

function validApplicationId(value: string | null): value is string {
  return Boolean(value && UUID_PATTERN.test(value));
}

export async function approveDoctorAction(formData: FormData): Promise<void> {
  const applicationId = formText(formData, "applicationId");
  const specialistId = formText(formData, "specialistId");

  if (
    !validApplicationId(applicationId) ||
    !specialistId ||
    !isValidSpecialistId(specialistId)
  ) {
    redirect(`${APPROVALS_PATH}?error=InvalidForm`);
  }

  const result = await approveDoctorApplication(applicationId, specialistId);
  finishAction(result, "approved");
}

export async function rejectDoctorAction(formData: FormData): Promise<void> {
  const applicationId = formText(formData, "applicationId");

  if (!validApplicationId(applicationId)) {
    redirect(`${APPROVALS_PATH}?error=InvalidForm`);
  }

  const result = await rejectDoctorApplication(applicationId);
  finishAction(result, "rejected");
}

export async function reopenDoctorAction(formData: FormData): Promise<void> {
  const applicationId = formText(formData, "applicationId");

  if (!validApplicationId(applicationId)) {
    redirect(`${APPROVALS_PATH}?error=InvalidForm`);
  }

  const result = await reopenDoctorApplication(applicationId);
  finishAction(result, "reopened");
}
