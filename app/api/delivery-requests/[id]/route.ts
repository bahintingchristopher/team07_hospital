import { NextResponse } from "next/server";
import { getSignedInPatientSession } from "../../../../lib/auth/session";
import { getDeliveryRequestByIdOrRef } from "../../../../lib/deliveries";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSignedInPatientSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required to view delivery requests." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  const delivery = await getDeliveryRequestByIdOrRef(id);

  if (!delivery) {
    return NextResponse.json(
      { error: "Delivery request not found." },
      { status: 404 },
    );
  }

  if (delivery.patientId !== session.patientId) {
    return NextResponse.json(
      { error: "Access denied. You can only view your own delivery requests." },
      { status: 403 },
    );
  }

  return NextResponse.json({ delivery });
}