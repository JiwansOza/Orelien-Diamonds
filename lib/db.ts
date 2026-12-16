import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import supabaseRoot from "./certificates/supabase-root-2021.json";

const state = globalThis as typeof globalThis & { orelienPrisma?: PrismaClient };

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getDb() {
  if (state.orelienPrisma) return state.orelienPrisma;
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) throw new Error("DATABASE_URL is required for the Orelien catalogue.");

  const url = new URL(connectionString);
  const suppliedProject = url.hostname === "db.kystqcjcstfukpcumyvi.supabase.co"
    || (url.hostname.endsWith(".pooler.supabase.com") && url.username === "postgres.kystqcjcstfukpcumyvi");
  const ca = process.env.DATABASE_SSL_CA?.trim() || (suppliedProject ? supabaseRoot.pem : undefined);
  const options = { connectionString, max: 5, connectionTimeoutMillis: 5000 };
  if (ca) {
    // pg URL SSL parameters override the explicit TLS configuration.
    for (const parameter of ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey"]) url.searchParams.delete(parameter);
    options.connectionString = url.href;
  }
  const adapter = new PrismaPg(ca ? { ...options, ssl: { ca, rejectUnauthorized: true } } : options);
  state.orelienPrisma = new PrismaClient({ adapter });
  return state.orelienPrisma;
}
