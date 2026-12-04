import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const { query } = vi.hoisted(() => ({
  query: vi.fn(),
}));

vi.mock("../../../../lib/db", () => ({
  getDb: () => ({ query }),
}));

describe("GET /api/specialists/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    query.mockResolvedValue([]);
  });

  it("returns 404 JSON when the specialist does not exist", async () => {
    const response = await GET(
      new Request("http://localhost/api/specialists/not-found"),
      { params: Promise.resolve({ id: "not-found" }) },
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({
      error: "Specialist not found.",
    });
    expect(query.mock.calls[0][0]).toContain("WHERE s.id = $1");
    expect(query.mock.calls[0][1]).toEqual(["not-found"]);
  });
});
