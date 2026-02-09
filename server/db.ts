import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../shared/schema.js";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

const isProduction = process.env.NODE_ENV === "production";
const isCloudDatabase = process.env.DATABASE_URL?.includes('railway.app') || 
                        process.env.DATABASE_URL?.includes('amazonaws.com') ||
                        process.env.DATABASE_URL?.includes('supabase.co') ||
                        process.env.DATABASE_URL?.includes('neon.tech') ||
                        process.env.DATABASE_URL?.includes('vercel-storage.com');

const shouldUseSSL = isProduction || isCloudDatabase;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.PG_POOL_MAX || "5"),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  ssl: shouldUseSSL
    ? {
        rejectUnauthorized: false,
      }
    : false,
});

export const db = drizzle(pool, { schema });
