import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Single shared connection pool for the app. Supabase exposes a pooled
 * Postgres connection string (port 6543) — use that here for serverless
 * deployments (Vercel). Use the direct connection (port 5432) for local
 * dev / migrations.
 *
 * DATABASE_URL example:
 * postgresql://postgres.[project]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
 */
const globalForDb = globalThis as unknown as {
  __dbPool?: Pool;
};

const pool =
  globalForDb.__dbPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    // Supabase pooled connections recommend a small max per serverless instance
    max: process.env.NODE_ENV === "production" ? 10 : 5,
    ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__dbPool = pool;
}

export const db = drizzle(pool, { schema });
export { schema };
export type Database = typeof db;
