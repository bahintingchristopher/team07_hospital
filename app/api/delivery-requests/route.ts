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

  const deliveries = await getDeliveryRequestsForPatient(session.patientId);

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

  let validation: Awaited<ReturnType<typeof validateDeliveryPayload>>;
  try {
    validation = await validateDeliveryPayload(body);
  } catch (error) {
    console.error("Failed to validate delivery request", error);
    return NextResponse.json(
      { error: "Unable to verify medicine availability. Please try again." },
      { status: 500 },
    );
  }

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
    const delivery = await createDeliveryRequest({
      patientId: session.patientId,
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
  } catch (error) {
    console.error("Failed to create delivery request", error);
    return NextResponse.json(
      { error: "Unable to save the delivery request. Please try again." },
      { status: 500 },
    );
  }
}
