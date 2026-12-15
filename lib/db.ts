import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const state = globalThis as typeof globalThis & { orelienPrisma?: PrismaClient };

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getDb() {
  if (state.orelienPrisma) return state.orelienPrisma;
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) throw new Error("DATABASE_URL is required for the Orelien catalogue.");

  const adapter = new PrismaPg({ connectionString, max: 5, connectionTimeoutMillis: 5000 });
  state.orelienPrisma = new PrismaClient({ adapter });
  return state.orelienPrisma;
}
