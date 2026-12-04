import type {
  Medicine,
  MedicineCategory,
  MedicineFilters,
} from "./types";
import { getDb } from "./db";

interface MedicineRow {
  id: string;
  hospital_id: string;
  name: string;
  generic_name: string;
  strength: string;
  form: string;
  category: MedicineCategory;
  description: string;
  price: number;
  available: boolean;
  stock_count: number;
  rx_required: boolean;
}

const medicineColumns = `
  id, hospital_id, name, generic_name, strength, form, category,
  description, price, available, stock_count, rx_required
`;

function mapMedicine(row: MedicineRow): Medicine {
  return {
    id: row.id,
    hospitalId: row.hospital_id,
    name: row.name,
    genericName: row.generic_name,
    strength: row.strength,
    form: row.form,
    category: row.category,
    description: row.description,
    price: row.price,
    available: row.available,
    stockCount: row.stock_count,
    rxRequired: row.rx_required,
  };
}

async function queryMedicines(filters: MedicineFilters): Promise<Medicine[]> {
  const conditions: string[] = [];
  const parameters: unknown[] = [];
  const addParameter = (value: unknown) => {
    parameters.push(value);
    return `$${parameters.length}`;
  };

  if (filters.hospitalId) {
    conditions.push(`hospital_id = ${addParameter(filters.hospitalId)}`);
  }

  if (filters.category) {
    conditions.push(`category = ${addParameter(filters.category)}`);
  }

  if (filters.availableOnly) {
    conditions.push("available = TRUE");
  }

  const normalizedQuery = filters.query?.trim().toLowerCase() ?? "";
  if (normalizedQuery) {
    const queryParameter = addParameter(normalizedQuery);
    conditions.push(
      `(POSITION(LOWER(${queryParameter}) IN LOWER(name)) > 0
        OR POSITION(LOWER(${queryParameter}) IN LOWER(generic_name)) > 0
        OR POSITION(LOWER(${queryParameter}) IN LOWER(strength)) > 0)`,
    );
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await getDb().query<MedicineRow>(
    `SELECT ${medicineColumns} FROM medicines ${whereClause} ORDER BY id`,
    parameters,
  );

  return rows.map(mapMedicine);
}

export async function getMedicines(
  filters: MedicineFilters = {},
): Promise<Medicine[]> {
  "use cache";

  return queryMedicines(filters);
}

export async function getMedicinesFresh(
  filters: MedicineFilters = {},
): Promise<Medicine[]> {
  return queryMedicines(filters);
}

export async function getMedicineById(id: string): Promise<Medicine | null> {
  const rows = await getDb().query<MedicineRow>(
    `SELECT ${medicineColumns} FROM medicines WHERE id = $1 LIMIT 1`,
    [id],
  );

  return rows[0] ? mapMedicine(rows[0]) : null;
}
