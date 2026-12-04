import { getPatientBookingAccess } from "../../../../lib/auth/session";
import { cancelPatientAppointment } from "../../../../lib/booking/services";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const appointmentIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(_request: Request, context: RouteContext) {
  const access = await getPatientBookingAccess();

  if (access.kind === "signed-out") {
    return Response.json(
      { ok: false, error: "Sign in as a patient to cancel an appointment." },
      { status: 401 },
    );
  }

  if (access.kind === "not-patient") {
    return Response.json(
      {
        ok: false,
        error: "Appointment access is available to patient accounts only.",
      },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  if (!appointmentIdPattern.test(id)) {
    return Response.json(
      { ok: false, error: "Appointment not found." },
      { status: 404 },
    );
  }

  const result = await cancelPatientAppointment(
    id,
    access.session.subjectId,
  );

  if (!result.ok) {
    return Response.json(
      { ok: false, error: result.message },
      { status: result.status },
    );
  }

  return Response.json({ ok: true });
}
