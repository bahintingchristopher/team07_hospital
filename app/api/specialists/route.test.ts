import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const { query } = vi.hoisted(() => ({
  query: vi.fn(),
}));

vi.mock("../../../lib/db", () => ({
  getDb: () => ({ query }),
}));

describe("GET /api/specialists", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    query.mockResolvedValue([
      {
        id: "specialist-001",
        name: "Dr. Elena Morris",
        specialty: "Cardiology",
        hospital_id: "hospital-001",
        hospital_name: "Green Valley Hospital",
        hospital_description: "Regional hospital",
        hospital_address: "1 Main Street",
        hospital_city: "Green Valley",
        hospital_region: "North",
        hospital_country: "US",
      },
    ]);
  });

  it("returns matching specialists from the shared directory query", async () => {
    const response = await GET(
      new Request(
        "http://localhost/api/specialists?q=Elena&specialty=Cardiology",
      ),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      specialists: [{ id: "specialist-001", specialty: "Cardiology" }],
    });
    expect(query.mock.calls[0][0]).toContain("s.name ILIKE $1");
    expect(query.mock.calls[0][0]).toContain("s.specialty = $2");
    expect(query.mock.calls[0][1]).toEqual(["%Elena%", "Cardiology"]);
  });

  it("returns a clear 400 JSON error for invalid search input", async () => {
    const response = await GET(
      new Request(`http://localhost/api/specialists?q=${"x".repeat(101)}`),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: "Invalid specialist search parameters.",
      details: [{ field: "q" }],
    });
    expect(query).not.toHaveBeenCalled();
  });
});
