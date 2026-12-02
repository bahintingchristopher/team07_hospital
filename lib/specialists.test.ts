import { beforeEach, describe, expect, it, vi } from "vitest";

import { getSpecialties, searchSpecialists } from "./specialists";

const { query } = vi.hoisted(() => ({
  query: vi.fn(),
}));

vi.mock("./db", () => ({
  getDb: () => ({ query }),
}));

interface SpecialistTestRow {
  id: string;
  name: string;
  specialty: string;
  hospital_id: string;
  hospital_name: string;
  hospital_description: string;
  hospital_address: string;
  hospital_city: string;
  hospital_region: string;
  hospital_country: string;
}

const rows: SpecialistTestRow[] = [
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
  {
    id: "specialist-002",
    name: "Dr. Elena Park",
    specialty: "Dermatology",
    hospital_id: "hospital-001",
    hospital_name: "Green Valley Hospital",
    hospital_description: "Regional hospital",
    hospital_address: "1 Main Street",
    hospital_city: "Green Valley",
    hospital_region: "North",
    hospital_country: "US",
  },
  {
    id: "specialist-003",
    name: "Dr. Percent_20%\\Smith",
    specialty: "Cardiology",
    hospital_id: "hospital-001",
    hospital_name: "Green Valley Hospital",
    hospital_description: "Regional hospital",
    hospital_address: "1 Main Street",
    hospital_city: "Green Valley",
    hospital_region: "North",
    hospital_country: "US",
  },
];

function literalLikeValue(pattern: string): string {
  return pattern.slice(1, -1).replace(/\\([\\%_])/g, "$1");
}

describe("specialist directory data", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    query.mockImplementation(
      async (statement: string, parameters: unknown[] = []) => {
        if (statement.includes("SELECT DISTINCT specialty")) {
          return [{ specialty: "Cardiology" }, { specialty: "Dermatology" }];
        }

        let nameQuery: string | null = null;
        let specialtyFilter: string | null = null;

        if (statement.includes("s.name ILIKE")) {
          nameQuery = literalLikeValue(String(parameters[0]));
        }
        if (statement.includes("s.specialty =")) {
          specialtyFilter = String(parameters[nameQuery === null ? 0 : 1]);
        }

        return rows
          .filter(
            (row) =>
              nameQuery === null ||
              row.name.toLowerCase().includes(nameQuery.toLowerCase()),
          )
          .filter(
            (row) =>
              specialtyFilter === null || row.specialty === specialtyFilter,
          )
          .sort((left, right) => left.name.localeCompare(right.name));
      },
    );
  });

  it("matches doctor names case-insensitively and partially", async () => {
    const specialists = await searchSpecialists({
      q: "  mOrRiS ",
      specialty: "",
    });

    expect(specialists.map((specialist) => specialist.id)).toEqual([
      "specialist-001",
    ]);
    expect(query.mock.calls[0][0]).toContain("s.name ILIKE $1");
    expect(query.mock.calls[0][1]).toEqual(["%mOrRiS%"]);
  });

  it("filters by exact specialty", async () => {
    const specialists = await searchSpecialists({
      q: "",
      specialty: "Cardiology",
    });

    expect(specialists.map((specialist) => specialist.id)).toEqual([
      "specialist-001",
      "specialist-003",
    ]);
    expect(query.mock.calls[0][0]).toContain("s.specialty = $1");
    expect(query.mock.calls[0][1]).toEqual(["Cardiology"]);
  });

  it("combines name and specialty filters with AND", async () => {
    const specialists = await searchSpecialists({
      q: "Elena",
      specialty: "Dermatology",
    });

    expect(specialists.map((specialist) => specialist.id)).toEqual([
      "specialist-002",
    ]);
    expect(query.mock.calls[0][0]).toContain("s.name ILIKE $1 ESCAPE E'\\\\'");
    expect(query.mock.calls[0][0]).toContain("s.specialty = $2");
    expect(query.mock.calls[0][1]).toEqual(["%Elena%", "Dermatology"]);
  });

  it("escapes LIKE wildcard characters in the name parameter", async () => {
    const specialists = await searchSpecialists({
      q: "Percent_20%\\Smith",
      specialty: "",
    });

    expect(specialists.map((specialist) => specialist.id)).toEqual([
      "specialist-003",
    ]);
    expect(query.mock.calls[0][1]).toEqual(["%Percent\\_20\\%\\\\Smith%"]);
  });

  it("returns an empty result when no name matches", async () => {
    const specialists = await searchSpecialists({
      q: "No Doctor",
      specialty: "",
    });

    expect(specialists).toEqual([]);
  });

  it("loads specialty options from distinct database values", async () => {
    await expect(getSpecialties()).resolves.toEqual([
      "Cardiology",
      "Dermatology",
    ]);
    expect(query.mock.calls[0][0]).toBe(
      "SELECT DISTINCT specialty FROM specialists ORDER BY specialty",
    );
  });
});
