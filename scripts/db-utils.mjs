import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

import { neon } from "@neondatabase/serverless";
import { splitSqlStatements } from "./sql-statements.mjs";

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env");
loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is required. Pull it from Vercel or configure it in .env.local.",
  );
}

export const sql = neon(connectionString);

export async function executeSqlFile(filePath) {
  const contents = await readFile(filePath, "utf8");

  for (const statement of splitSqlStatements(contents)) {
    await sql.query(statement);
  }
}

export async function listSqlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".sql"))
    .map((entry) => resolve(directory, entry.name))
    .sort();
}
