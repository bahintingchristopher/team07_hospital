import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.hoisted(() => vi.fn());

vi.mock("./db", () => ({
  getDb: () => ({ query }),
}));

import {
  createDeliveryRequest,
  getDeliveryRequestsForPatient,
  validateDeliveryPayload,
} from "./deliveries";

const medicineRow = {
  id: "medicine-001",
  hospital_id: "hospital-001",
  name: "Amoxicillin",
  generic_name: "Amoxicillin Trihydrate",
  strength: "500 mg",
  form: "Oral Capsule",
  category: "Antibiotics",
  description:
    "Broad-spectrum penicillin antibiotic used to treat bacterial infections.",
  price: 14.5,
  available: true,
  stock_count: 42,
  rx_required: true,
};

const deliveryRow = {
  id: "delivery-db-001",
  reference_code: "DEL-2026-4217",
  patient_id: "patient-001",
  hospital_id: "hospital-001",
  delivery_address: "1820 Cedar Avenue, Madison, WI 53703",
  contact_phone: "+1-608-555-0142",
  notes: null,
  status: "preparing",
  estimated_delivery: "Pending pharmacy review",
  created_at: "2026-12-09T15:30:00.000Z",
  item_id: "delivery-item-db-001",
  medicine_id: "medicine-001",
  medicine_name: "Amoxicillin",
  strength: "500 mg",
  quantity: 2,
};

describe("delivery database services", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("loads a patient's requests and items from PostgreSQL", async () => {
    query.mockResolvedValue([deliveryRow]);

    const deliveries = await getDeliveryRequestsForPatient("patient-001");

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("FROM delivery_requests AS d"),
      ["patient-001"],
    );
    expect(deliveries).toHaveLength(1);
    expect(deliveries[0]).toMatchObject({
      id: "delivery-db-001",
      patientId: "patient-001",
      status: "preparing",
      items: [
        {
          medicineId: "medicine-001",
          medicineName: "Amoxicillin",
          quantity: 2,
        },
      ],
    });
  });

  it("persists new requests and returns the inserted database row", async () => {
    query
      .mockResolvedValueOnce([medicineRow])
      .mockResolvedValueOnce([deliveryRow]);

    const delivery = await createDeliveryRequest({
      patientId: "patient-001",
      hospitalId: "hospital-001",
      deliveryAddress: "1820 Cedar Avenue, Madison, WI 53703",
      contactPhone: "+1-608-555-0142",
      items: [{ medicineId: "medicine-001", quantity: 2 }],
    });

    const [statement, parameters] = query.mock.calls[1];
    expect(query.mock.calls[0][0]).toContain("FROM medicines WHERE id = $1");
    expect(statement).toContain("INSERT INTO delivery_requests");
    expect(statement).toContain("INSERT INTO delivery_items");
    expect(parameters[2]).toBe("patient-001");
    expect(JSON.parse(parameters[7])).toMatchObject([
      {
        medicine_id: "medicine-001",
        medicine_name: "Amoxicillin",
        quantity: 2,
      },
    ]);
    expect(delivery.id).toBe("delivery-db-001");
    expect(delivery.referenceCode).toBe("DEL-2026-4217");
  });

  it("validates delivery items against medicine records in PostgreSQL", async () => {
    query.mockResolvedValueOnce([medicineRow]);

    await expect(
      validateDeliveryPayload({
        deliveryAddress: "1820 Cedar Avenue, Madison, WI 53703",
        contactPhone: "+1-608-555-0142",
        items: [{ medicineId: "medicine-001", quantity: 2 }],
      }),
    ).resolves.toEqual({ valid: true, errors: [] });
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("FROM medicines WHERE id = $1"),
      ["medicine-001"],
    );
  });

  it("surfaces database write failures instead of returning an in-memory request", async () => {
    query
      .mockResolvedValueOnce([medicineRow])
      .mockRejectedValueOnce(new Error("Database unavailable"));

    await expect(
      createDeliveryRequest({
        patientId: "patient-001",
        hospitalId: "hospital-001",
        deliveryAddress: "1820 Cedar Avenue, Madison, WI 53703",
        contactPhone: "+1-608-555-0142",
        items: [{ medicineId: "medicine-001", quantity: 1 }],
      }),
    ).rejects.toThrow("Database unavailable");
  });
});
