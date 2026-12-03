import { randomUUID } from "node:crypto";
import { getPrisma, hasDatabaseUrl } from "./db";
import { getMedicineById } from "./medicines";
import type { DeliveryItem, DeliveryRequest, DeliveryTimelineStep } from "./types";

const seededDeliveryRequests: DeliveryRequest[] = [
  {
    id: "delivery-001",
    referenceCode: "DEL-2026-8412",
    patientId: "patient-001",
    hospitalId: "hospital-001",
    items: [
      {
        medicineId: "medicine-001",
        medicineName: "Amoxicillin",
        strength: "500 mg",
        quantity: 1,
      },
      {
        medicineId: "medicine-002",
        medicineName: "Acetaminophen Extra Strength",
        strength: "500 mg",
        quantity: 2,
      },
    ],
    deliveryAddress: "742 Evergreen Terrace, Apt 4B, North Example City",
    contactPhone: "+1-202-555-0101",
    notes: "Leave with front desk concierge if not home.",
    status: "out_for_delivery",
    estimatedDelivery: "Today, 3:30 PM - 5:00 PM",
    createdAt: "2026-11-23T09:15:00Z",
    timeline: [
      {
        status: "awaiting_confirmation",
        label: "Request Submitted (Awaiting Confirmation)",
        timestamp: "Nov 23, 2026 - 9:15 AM",
        completed: true,
      },
      {
        status: "confirmed",
        label: "Prescription & Order Confirmed",
        timestamp: "Nov 23, 2026 - 10:02 AM",
        completed: true,
      },
      {
        status: "preparing",
        label: "Packed at Hospital Pharmacy",
        timestamp: "Nov 23, 2026 - 11:40 AM",
        completed: true,
      },
      {
        status: "out_for_delivery",
        label: "Out for Home Delivery",
        timestamp: "Nov 23, 2026 - 1:25 PM",
        completed: true,
      },
      {
        status: "delivered",
        label: "Delivered to Patient",
        timestamp: null,
        completed: false,
      },
    ],
  },
  {
    id: "delivery-002",
    referenceCode: "DEL-2026-8419",
    patientId: "patient-001",
    hospitalId: "hospital-001",
    items: [
      {
        medicineId: "medicine-003",
        medicineName: "Lisinopril",
        strength: "10 mg",
        quantity: 1,
      },
    ],
    deliveryAddress: "742 Evergreen Terrace, Apt 4B, North Example City",
    contactPhone: "+1-202-555-0101",
    notes: null,
    status: "awaiting_confirmation",
    estimatedDelivery: "Pending pharmacy review",
    createdAt: "2026-11-23T13:50:00Z",
    timeline: [
      {
        status: "awaiting_confirmation",
        label: "Request Submitted (Awaiting Confirmation)",
        timestamp: "Nov 23, 2026 - 1:50 PM",
        completed: true,
      },
      {
        status: "confirmed",
        label: "Prescription & Order Confirmed",
        timestamp: null,
        completed: false,
      },
      {
        status: "preparing",
        label: "Packed at Hospital Pharmacy",
        timestamp: null,
        completed: false,
      },
      {
        status: "out_for_delivery",
        label: "Out for Home Delivery",
        timestamp: null,
        completed: false,
      },
      {
        status: "delivered",
        label: "Delivered to Patient",
        timestamp: null,
        completed: false,
      },
    ],
  },
];

const memoryDeliveries: DeliveryRequest[] = [...seededDeliveryRequests];

function buildInitialTimeline(createdAtIso: string): DeliveryTimelineStep[] {
  const formatted = new Date(createdAtIso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return [
    {
      status: "awaiting_confirmation",
      label: "Request Submitted (Awaiting Confirmation)",
      timestamp: formatted,
      completed: true,
    },
    {
      status: "confirmed",
      label: "Prescription & Order Confirmed",
      timestamp: null,
      completed: false,
    },
    {
      status: "preparing",
      label: "Packed at Hospital Pharmacy",
      timestamp: null,
      completed: false,
    },
    {
      status: "out_for_delivery",
      label: "Out for Home Delivery",
      timestamp: null,
      completed: false,
    },
    {
      status: "delivered",
      label: "Delivered to Patient",
      timestamp: null,
      completed: false,
    },
  ];
}

function generateReferenceCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `DEL-${year}-${suffix}`;
}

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

export function validateDeliveryPayload(
  input: Partial<CreateDeliveryRequestInput>,
): { valid: true; errors: [] } | { valid: false; errors: DeliveryValidationError[] } {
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
    input.items.forEach((item, index) => {
      const med = item?.medicineId ? getMedicineById(item.medicineId) : null;
      if (!med) {
        errors.push({
          field: `items.${index}.medicineId`,
          message: "Selected medicine could not be found in the hospital catalog.",
        });
        return;
      }

      if (!med.available || med.stockCount <= 0) {
        errors.push({
          field: `items.${index}.medicineId`,
          message: `${med.name} (${med.strength}) is currently out of stock and unavailable for delivery.`,
        });
        return;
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
    });
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [] };
}

export async function createDeliveryRequest(
  input: CreateDeliveryRequestInput,
): Promise<DeliveryRequest> {
  const resolvedItems: Array<DeliveryItem & { unitPrice: number; hospitalId: string }> =
    input.items.map((item) => {
      const med = getMedicineById(item.medicineId);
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
    });

  const id = randomUUID();
  const referenceCode = generateReferenceCode();
  const createdAt = new Date().toISOString();
  const hospitalId =
    input.hospitalId?.trim() || resolvedItems[0]?.hospitalId || "hospital-001";
  const deliveryAddress = input.deliveryAddress.trim();
  const contactPhone = input.contactPhone.trim();
  const notes = input.notes?.trim() ? input.notes.trim() : null;

  if (hasDatabaseUrl()) {
    try {
      const prisma = getPrisma();
      const created = await prisma.deliveryRequest.create({
        data: {
          id,
          referenceCode,
          patientId: input.patientId,
          hospitalId,
          deliveryAddress,
          contactPhone,
          notes,
          status: "awaiting_confirmation",
          estimatedDelivery: "Pending pharmacy review",
          items: {
            create: resolvedItems.map((item) => ({
              medicineId: item.medicineId,
              medicineName: item.medicineName,
              strength: item.strength,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
            })),
          },
        },
        include: { items: true },
      });

      const formatted: DeliveryRequest = {
        id: created.id,
        referenceCode: created.referenceCode,
        patientId: created.patientId,
        hospitalId: created.hospitalId,
        items: created.items.map((i) => ({
          medicineId: i.medicineId,
          medicineName: i.medicineName,
          strength: i.strength,
          quantity: i.quantity,
        })),
        deliveryAddress: created.deliveryAddress,
        contactPhone: created.contactPhone,
        notes: created.notes,
        status: "awaiting_confirmation",
        estimatedDelivery: created.estimatedDelivery,
        createdAt: created.createdAt.toISOString(),
        timeline: buildInitialTimeline(created.createdAt.toISOString()),
      };

      memoryDeliveries.unshift(formatted);
      return formatted;
    } catch {
      // Fall back to in-memory store if database migration has not been applied yet
    }
  }

  const fallbackRecord: DeliveryRequest = {
    id,
    referenceCode,
    patientId: input.patientId,
    hospitalId,
    items: resolvedItems.map(({ medicineId, medicineName, strength, quantity }) => ({
      medicineId,
      medicineName,
      strength,
      quantity,
    })),
    deliveryAddress,
    contactPhone,
    notes,
    status: "awaiting_confirmation",
    estimatedDelivery: "Pending pharmacy review",
    createdAt,
    timeline: buildInitialTimeline(createdAt),
  };

  memoryDeliveries.unshift(fallbackRecord);
  return fallbackRecord;
}

function cloneDelivery(request: DeliveryRequest): DeliveryRequest {
  return {
    ...request,
    items: request.items.map((item) => ({ ...item })),
    timeline: request.timeline.map((step) => ({ ...step })),
  };
}

export function getAllDeliveryRequests(): DeliveryRequest[] {
  return memoryDeliveries.map(cloneDelivery);
}

export function getDeliveryRequestsForPatient(
  patientId: string,
): DeliveryRequest[] {
  return memoryDeliveries
    .filter((record) => record.patientId === patientId)
    .map(cloneDelivery);
}

export function getDeliveryRequestByIdOrRef(
  idOrRef: string,
): DeliveryRequest | null {
  const normalized = idOrRef.trim().toLowerCase();
  const match = memoryDeliveries.find(
    (record) =>
      record.id.toLowerCase() === normalized ||
      record.referenceCode.toLowerCase() === normalized,
  );

  return match ? cloneDelivery(match) : null;
}
