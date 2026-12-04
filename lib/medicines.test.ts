import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.hoisted(() => vi.fn());

vi.mock("./db", () => ({
  getDb: () => ({ query }),
}));

import { getMedicineById, getMedicinesFresh } from "./medicines";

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

describe("medicine database services", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("maps database records and applies parameterized catalog filters", async () => {
    query.mockResolvedValue([medicineRow]);

    const medicines = await getMedicinesFresh({
      hospitalId: "hospital-001",
      category: "Antibiotics",
      query: " AMOX ",
      availableOnly: true,
    });

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining(
        "FROM medicines WHERE hospital_id = $1 AND category = $2 AND available = TRUE",
      ),
      ["hospital-001", "Antibiotics", "amox"],
    );
    expect(medicines).toEqual([
      {
        id: "medicine-001",
        hospitalId: "hospital-001",
        name: "Amoxicillin",
        genericName: "Amoxicillin Trihydrate",
        strength: "500 mg",
        form: "Oral Capsule",
        category: "Antibiotics",
        description:
          "Broad-spectrum penicillin antibiotic used to treat bacterial infections.",
        price: 14.5,
        available: true,
        stockCount: 42,
        rxRequired: true,
      },
    ]);
  });

  it("returns null when the requested medicine does not exist", async () => {
    query.mockResolvedValue([]);

    await expect(getMedicineById("missing")).resolves.toBeNull();
  });
});
