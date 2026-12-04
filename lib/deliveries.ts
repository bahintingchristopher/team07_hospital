import { randomInt, randomUUID } from "node:crypto";
import { getDb } from "./db";
import { getMedicineById } from "./medicines";
import type { DeliveryItem, DeliveryRequest, DeliveryTimelineStep } from "./types";

const timelineSteps: Array<{
  status: Exclude<DeliveryRequest["status"], "cancelled">;
  label: string;
}> = [
  {
    status: "awaiting_confirmation",
    label: "Request Submitted (Awaiting Confirmation)",
  },
  { status: "confirmed", label: "Prescription & Order Confirmed" },
  { status: "preparing", label: "Packed at Hospital Pharmacy" },
  { status: "out_for_delivery", label: "Out for Home Delivery" },
  { status: "delivered", label: "Delivered to Patient" },
];

interface DeliveryRow {
  id: string;
  reference_code: string;
  patient_id: string;
  hospital_id: string;
  delivery_address: string;
  contact_phone: string;
  notes: string | null;
  status: string;
  estimated_delivery: string;
  created_at: string;
  item_id: string | null;
  medicine_id: string | null;
  medicine_name: string | null;
  strength: string | null;
  quantity: number | null;
}

function getDeliveryStatus(status: string): DeliveryRequest["status"] {
  switch (status) {
    case "awaiting_confirmation":
    case "confirmed":
    case "preparing":
    case "out_for_delivery":
    case "delivered":
    case "cancelled":
      return status;
    default:
      throw new Error(`Unknown delivery status: ${status}`);
  }
}

function buildTimeline(
  status: DeliveryRequest["status"],
  createdAtIso: string,
): DeliveryTimelineStep[] {
  const formatted = new Date(createdAtIso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  const currentStep = timelineSteps.findIndex((step) => step.status === status);
  const timeline: DeliveryTimelineStep[] = timelineSteps.map((step, index) => ({
    ...step,
    timestamp: index === 0 ? formatted : null,
    completed: status === "cancelled" ? index === 0 : index <= currentStep,
  }));

  if (status === "cancelled") {
    timeline.push({
      status: "cancelled",
      label: "Delivery Request Cancelled",
      timestamp: null,
      completed: true,
    });
  }

  return timeline;
}

function mapDeliveryRows(rows: DeliveryRow[]): DeliveryRequest[] {
  const deliveries = new Map<string, DeliveryRequest>();

  for (const row of rows) {
    let delivery = deliveries.get(row.id);

    if (!delivery) {
      const status = getDeliveryStatus(row.status);
      const createdAt = new Date(row.created_at).toISOString();
      delivery = {
        id: row.id,
        referenceCode: row.reference_code,
        patientId: row.patient_id,
        hospitalId: row.hospital_id,
        items: [],
        deliveryAddress: row.delivery_address,
        contactPhone: row.contact_phone,
        notes: row.notes,
        status,
        estimatedDelivery: row.estimated_delivery,
        createdAt,
        timeline: buildTimeline(status, createdAt),
      };
      deliveries.set(row.id, delivery);
    }

    if (row.item_id !== null) {
      if (
        row.medicine_id === null ||
        row.medicine_name === null ||
        row.strength === null ||
        row.quantity === null
      ) {
        throw new Error(`Delivery item data is incomplete for ${row.id}.`);
      }

      delivery.items.push({
        medicineId: row.medicine_id,
        medicineName: row.medicine_name,
        strength: row.strength,
        quantity: row.quantity,
      });
    }
  }

  return [...deliveries.values()];
}

function generateReferenceCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomInt(1000, 10000);
  return `DEL-${year}-${suffix}`;
}

const deliverySelect = `
  SELECT
    d.id,
    d.reference_code,
    d.patient_id,
    d.hospital_id,
    d.delivery_address,
    d.contact_phone,
    d.notes,
    d.status,
    d.estimated_delivery,
    d.created_at::text AS created_at,
    i.id AS item_id,
    i.medicine_id,
    i.medicine_name,
    i.strength,
    i.quantity
  FROM delivery_requests AS d
  LEFT JOIN delivery_items AS i ON i.delivery_request_id = d.id
`;

export interface CreateDeliveryItemInput {
  medicineId: string;
  quantity: number;
}

export interface CreateDeliveryRequestInput {
  patientId: string;
  hospitalId?: string;
  deliveryAddress: string;
  contactPhone: string;
  notes?: string | null;
  items: CreateDeliveryItemInput[];
}

export interface DeliveryValidationError {
  field: string;
  message: string;
}

export async function validateDeliveryPayload(
  input: Partial<CreateDeliveryRequestInput>,
): Promise<
  | { valid: true; errors: [] }
  | { valid: false; errors: DeliveryValidationError[] }
> {
  const errors: DeliveryValidationError[] = [];

  const address = input.deliveryAddress?.trim() ?? "";
  if (address.length < 8) {
    errors.push({
      field: "deliveryAddress",
      message: "Enter a complete street delivery address (at least 8 characters).",
    });
  }

  const rawPhone = input.contactPhone?.trim() ?? "";
  const phoneDigits = rawPhone.replace(/\D/g, "");
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.push({
      field: "contactPhone",
      message: "Enter a valid contact phone number (7 to 15 digits).",
    });
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    errors.push({
      field: "items",
      message: "Select at least one available medicine for home delivery.",
    });
  } else {
    for (const [index, item] of input.items.entries()) {
      const med = item?.medicineId
        ? await getMedicineById(item.medicineId)
        : null;
      if (!med) {
        errors.push({
          field: `items.${index}.medicineId`,
          message: "Selected medicine could not be found in the hospital catalog.",
        });
        continue;
      }

      if (!med.available || med.stockCount <= 0) {
        errors.push({
          field: `items.${index}.medicineId`,
          message: `${med.name} (${med.strength}) is currently out of stock and unavailable for delivery.`,
        });
        continue;
      }

      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        errors.push({
          field: `items.${index}.quantity`,
          message: `Quantity for ${med.name} must be at least 1.`,
        });
      } else if (qty > med.stockCount) {
        errors.push({
          field: `items.${index}.quantity`,
          message: `Only ${med.stockCount} unit(s) of ${med.name} are available in stock.`,
        });
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [] };
}

export async function createDeliveryRequest(
  input: CreateDeliveryRequestInput,
): Promise<DeliveryRequest> {
  const resolvedItems: Array<
    DeliveryItem & { unitPrice: number; hospitalId: string }
  > = await Promise.all(
    input.items.map(async (item) => {
      const med = await getMedicineById(item.medicineId);
      if (!med || !med.available || med.stockCount < item.quantity) {
        throw new Error(
          med
            ? `${med.name} is unavailable or has insufficient stock.`
            : "Requested medicine is unavailable.",
        );
      }

      return {
        medicineId: med.id,
        medicineName: med.name,
        strength: med.strength,
        quantity: item.quantity,
        unitPrice: med.price,
        hospitalId: med.hospitalId,
      };
    }),
  );

  if (resolvedItems.length === 0) {
    throw new Error("Select at least one medicine for delivery.");
  }

  const id = randomUUID();
  const referenceCode = generateReferenceCode();
  const hospitalId =
    input.hospitalId?.trim() || resolvedItems[0].hospitalId;
  const deliveryAddress = input.deliveryAddress.trim();
  const contactPhone = input.contactPhone.trim();
  const notes = input.notes?.trim() ? input.notes.trim() : null;

  const items = resolvedItems.map((item) => ({
    id: randomUUID(),
    medicine_id: item.medicineId,
    medicine_name: item.medicineName,
    strength: item.strength,
    quantity: item.quantity,
    unit_price: item.unitPrice,
  }));
  const rows = await getDb().query<DeliveryRow>(
    `WITH inserted_request AS (
       INSERT INTO delivery_requests (
         id, reference_code, patient_id, hospital_id, delivery_address,
         contact_phone, notes, status, estimated_delivery
       )
       VALUES (
         $1, $2, $3, $4, $5, $6, $7,
         'awaiting_confirmation', 'Pending pharmacy review'
       )
       RETURNING id, reference_code, patient_id, hospital_id, delivery_address,
                 contact_phone, notes, status, estimated_delivery, created_at
     ),
     inserted_items AS (
       INSERT INTO delivery_items (
         id, delivery_request_id, medicine_id, medicine_name, strength,
         quantity, unit_price
       )
       SELECT item.id, request.id, item.medicine_id, item.medicine_name,
              item.strength, item.quantity, item.unit_price
       FROM inserted_request AS request
       CROSS JOIN jsonb_to_recordset($8::jsonb) AS item(
         id text,
         medicine_id text,
         medicine_name text,
         strength text,
         quantity integer,
         unit_price double precision
       )
       RETURNING id, delivery_request_id, medicine_id, medicine_name,
                 strength, quantity
     )
     SELECT
       request.id,
       request.reference_code,
       request.patient_id,
       request.hospital_id,
       request.delivery_address,
       request.contact_phone,
       request.notes,
       request.status,
       request.estimated_delivery,
       request.created_at::text AS created_at,
       item.id AS item_id,
       item.medicine_id,
       item.medicine_name,
       item.strength,
       item.quantity
     FROM inserted_request AS request
     JOIN inserted_items AS item ON item.delivery_request_id = request.id
     ORDER BY item.id`,
    [
      id,
      referenceCode,
      input.patientId,
      hospitalId,
      deliveryAddress,
      contactPhone,
      notes,
      JSON.stringify(items),
    ],
  );
  const [delivery] = mapDeliveryRows(rows);

  if (!delivery) {
    throw new Error("The delivery request was not returned after insertion.");
  }

  return delivery;
}

export async function getDeliveryRequestsForPatient(
  patientId: string,
): Promise<DeliveryRequest[]> {
  const rows = await getDb().query<DeliveryRow>(
    `${deliverySelect}
     WHERE d.patient_id = $1
     ORDER BY d.created_at DESC, d.id, i.id`,
    [patientId],
  );
  return mapDeliveryRows(rows);
}

export async function getDeliveryRequestByIdOrRef(
  idOrRef: string,
): Promise<DeliveryRequest | null> {
  const normalized = idOrRef.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  const rows = await getDb().query<DeliveryRow>(
    `${deliverySelect}
     WHERE lower(d.id) = $1 OR lower(d.reference_code) = $1
     ORDER BY i.id`,
    [normalized],
  );
  return mapDeliveryRows(rows)[0] ?? null;
}
