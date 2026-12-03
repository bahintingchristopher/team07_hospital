import { NextResponse } from "next/server";
import { getSignedInPatientSession } from "../../../lib/auth/session";
import {
  createDeliveryRequest,
  getDeliveryRequestsForPatient,
  validateDeliveryPayload,
  type CreateDeliveryItemInput,
} from "../../../lib/deliveries";

export async function GET() {
  const session = await getSignedInPatientSession();

  if (!session) {
    return NextResponse.json(
      { error: "You must be signed in to view delivery requests." },
      { status: 401 },
    );
  }

  const patientKey = session.patientId ?? session.subjectId;
  const deliveries = getDeliveryRequestsForPatient(patientKey);

  return NextResponse.json({ deliveries });
}

export async function POST(request: Request) {
  const session = await getSignedInPatientSession();

  if (!session) {
    return NextResponse.json(
      { error: "Sign in as a patient before submitting a medicine delivery request." },
      { status: 401 },
    );
  }

  let body: {
    hospitalId?: string;
    deliveryAddress?: string;
    contactPhone?: string;
    notes?: string;
    items?: CreateDeliveryItemInput[];
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request payload." },
      { status: 400 },
    );
  }

  const validation = validateDeliveryPayload(body);

  if (!validation.valid) {
    return NextResponse.json(
      {
        error: "Please fix the highlighted delivery details before submitting.",
        fieldErrors: validation.errors,
      },
      { status: 400 },
    );
  }

  try {
    const patientKey = session.patientId ?? session.subjectId;
    const delivery = await createDeliveryRequest({
      patientId: patientKey,
      hospitalId: body.hospitalId,
      deliveryAddress: body.deliveryAddress!,
      contactPhone: body.contactPhone!,
      notes: body.notes ?? null,
      items: body.items!,
    });

    return NextResponse.json(
      {
        referenceCode: delivery.referenceCode,
        status: delivery.status,
        delivery,
      },
      { status: 201 },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to process delivery request.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
