import type { Hospital, Specialist } from "./types";
import { getDb } from "./db";
import { z } from "zod";

export const specialistSearchSchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  specialty: z.string().optional().default(""),
});

export type SpecialistSearchInput = z.infer<typeof specialistSearchSchema>;

interface SpecialistRow {
  id: string;
  name: string;
  specialty: string;
  hospital_id: string;
}

function mapSpecialist(row: SpecialistRow): Specialist {
  return {
    id: row.id,
    name: row.name,
    specialty: row.specialty,
    hospitalId: row.hospital_id,
  };
}

interface SpecialistWithHospitalRow extends SpecialistRow {
  hospital_name: string;
  hospital_description: string;
  hospital_address: string;
  hospital_city: string;
  hospital_region: string;
  hospital_country: string;
}

export interface SpecialistWithHospital extends Specialist {
  hospital: Hospital;
}

function mapSpecialistWithHospital(
  row: SpecialistWithHospitalRow,
): SpecialistWithHospital {
  return {
    ...mapSpecialist(row),
    hospital: {
      id: row.hospital_id,
      name: row.hospital_name,
      description: row.hospital_description,
      location: {
        address: row.hospital_address,
        city: row.hospital_city,
        region: row.hospital_region,
        country: row.hospital_country,
      },
    },
  };
}

const specialistWithHospitalColumns = `
  s.id, s.name, s.specialty, s.hospital_id,
  h.name AS hospital_name, h.description AS hospital_description,
  h.address AS hospital_address, h.city AS hospital_city,
  h.region AS hospital_region, h.country AS hospital_country
`;

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export function isValidSpecialistId(id: string): boolean {
  return /^specialist-\d{3}$/.test(id);
}

export async function getSpecialistsWithHospitals(): Promise<
  SpecialistWithHospital[]
> {
  return searchSpecialists({ q: "", specialty: "" });
}

export async function searchSpecialists(
  filters: SpecialistSearchInput,
): Promise<SpecialistWithHospital[]> {
  const conditions: string[] = [];
  const parameters: string[] = [];
  const query = filters.q.trim().slice(0, 100);

  if (query) {
    parameters.push(`%${escapeLikePattern(query)}%`);
    conditions.push(`s.name ILIKE $${parameters.length} ESCAPE E'\\\\'`);
  }

  if (filters.specialty) {
    parameters.push(filters.specialty);
    conditions.push(`s.specialty = $${parameters.length}`);
  }

  const rows = await getDb().query<SpecialistWithHospitalRow>(
    `SELECT ${specialistWithHospitalColumns}
     FROM specialists s
     JOIN hospitals h ON h.id = s.hospital_id
     ${conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""}
     ORDER BY s.name, s.id`,
    parameters,
  );
  return rows.map(mapSpecialistWithHospital);
}

export async function getSpecialties(): Promise<string[]> {
  const rows = await getDb().query<{ specialty: string }>(
    "SELECT DISTINCT specialty FROM specialists ORDER BY specialty",
  );
  return rows.map((row) => row.specialty);
}

export async function getSpecialists(): Promise<Specialist[]> {
  const rows = await getDb().query<SpecialistRow>(
    "SELECT id, name, specialty, hospital_id FROM specialists ORDER BY id",
  );
  return rows.map(mapSpecialist);
}

export async function getSpecialistById(
  id: string,
): Promise<Specialist | null> {
  const rows = await getDb().query<SpecialistRow>(
    "SELECT id, name, specialty, hospital_id FROM specialists WHERE id = $1 LIMIT 1",
    [id],
  );
  return rows[0] ? mapSpecialist(rows[0]) : null;
}

export async function getSpecialistWithHospitalById(
  id: string,
): Promise<SpecialistWithHospital | null> {
  const rows = await getDb().query<SpecialistWithHospitalRow>(
    `SELECT ${specialistWithHospitalColumns}
     FROM specialists s
     JOIN hospitals h ON h.id = s.hospital_id
     WHERE s.id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] ? mapSpecialistWithHospital(rows[0]) : null;
}

export async function getSpecialistsByHospital(
  hospitalId?: string | null,
): Promise<Specialist[]> {
  const rows = hospitalId
    ? await getDb().query<SpecialistRow>(
        "SELECT id, name, specialty, hospital_id FROM specialists WHERE hospital_id = $1 ORDER BY id",
        [hospitalId],
      )
    : await getDb().query<SpecialistRow>(
        "SELECT id, name, specialty, hospital_id FROM specialists ORDER BY id",
      );
  return rows.map(mapSpecialist);
}
