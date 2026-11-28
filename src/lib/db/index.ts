import { PrismaClient } from "@prisma/client";

/**
 * Database client (Supabase Postgres via Prisma).
 * Runtime uses DATABASE_URL (pooler); migrations/push use DIRECT_URL.
 * STORAGE_DRIVER=local|s3|supabase controls file storage separately.
 */
const globalForPrisma = globalThis as unknown as { __bluPrisma?: PrismaClient };

export const prisma =
  globalForPrisma.__bluPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__bluPrisma = prisma;
}

export function getStorageDriver(): "local" | "s3" | "supabase" {
  const driver = process.env.STORAGE_DRIVER ?? "local";
  if (driver === "s3" || driver === "supabase") return driver;
  return "local";
}
