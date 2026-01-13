import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.error("❌ DATABASE_URL environment variable is not set!");
  console.error("Please ensure you have:");
  console.error("1. Created a PostgreSQL service in Railway");
  console.error("2. Connected the PostgreSQL service to your application service");
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

console.log("✓ DATABASE_URL is set, initializing database connection...");

const isProduction = process.env.NODE_ENV === "production";

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction
    ? {
        rejectUnauthorized: false, // Necessário para Railway e outras plataformas em nuvem
      }
    : false,
});

export const db = drizzle(pool, { schema });
