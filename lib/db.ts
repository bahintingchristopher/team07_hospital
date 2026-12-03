import "server-only";

import { neon } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "./generated/prisma/client";

interface DatabaseClient {
  query<Row = Record<string, unknown>>(
    statement: string,
    parameters?: unknown[],
  ): Promise<Row[]>;
}

let client: DatabaseClient | undefined;

export function getDb(): DatabaseClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is required. Configure it in your local environment or Vercel project settings.",
    );
  }

  if (!client) {
    const neonClient = neon(connectionString);
    client = {
      async query<Row>(
        statement: string,
        parameters?: unknown[],
      ): Promise<Row[]> {
        return (await neonClient.query(statement, parameters)) as Row[];
      },
    };
    return client;
  }

  return client;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export function getPrisma(): PrismaClient {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }

  const connectionString =
    process.env.DATABASE_URL ?? process.env.DATABASE_URL_UNPOOLED;

  if (!connectionString) {
    throw new Error("Set DATABASE_URL to enable doctor availability.");
  }

  const client = new PrismaClient({
    adapter: new PrismaNeon({ connectionString }),
  });

  globalForPrisma.prisma = client;

  return client;
}
