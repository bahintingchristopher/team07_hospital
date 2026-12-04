// app/api/appointments/route.ts

import { submitBookingRequest } from "../../../lib/booking/services";
import { getPatientBookingAccess } from "../../../lib/auth/session";
import { getAppointmentHistory } from "../../../lib/booking/history";

export async function GET() {
  const access = await getPatientBookingAccess();

  if (access.kind === "signed-out") {
    return Response.json(
      { error: "Sign in as a patient to view appointments." },
      { status: 401 },
    );
  }

  if (access.kind === "not-patient") {
    return Response.json(
      { error: "Appointment access is available to patient accounts only." },
      { status: 403 },
    );
  }

  const appointments = await getAppointmentHistory();

  return Response.json({ appointments });
}

export async function POST(request: Request) {
  const access = await getPatientBookingAccess();

  if (access.kind === "signed-out") {
    return Response.json(
      {
        ok: false,
        errors: {
          fields: {},
          formError: "Sign in as a patient to book an appointment.",
        },
      },
      { status: 401 },
    );
  }

  if (access.kind === "not-patient") {
    return Response.json(
      {
        ok: false,
        errors: {
          fields: {},
          formError: "Appointment booking is available to patient accounts only.",
        },
      },
      { status: 403 },
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) {
      return Response.json(
        {
          ok: false,
          errors: {
            fields: {},
            formError: "Send a valid JSON booking request.",
          },
        },
        { status: 400 },
      );
    }

    throw error;
  }

  const result = await submitBookingRequest(
    payload,
    request.headers.get("Idempotency-Key"),
  );

  if (!result.ok) {
    return Response.json(
      {
        ok: false,
        errors: result.errors,
        ...(result.alternatives ? { alternatives: result.alternatives } : {}),
      },
      { status: result.status },
    );
  }

  return Response.json(
    {
      ok: true,
      requestId: result.requestId,
      replayed: result.replayed,
      status: result.status,
      message: result.message,
    },
    { status: result.replayed ? 200 : 201 },
  );
}
