import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../shared/schema.js";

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
// Verifica se a DATABASE_URL é de uma plataforma em nuvem (Railway, etc.)
const isCloudDatabase = process.env.DATABASE_URL?.includes('railway.app') || 
                        process.env.DATABASE_URL?.includes('amazonaws.com') ||
                        process.env.DATABASE_URL?.includes('supabase.co') ||
                        process.env.DATABASE_URL?.includes('neon.tech') ||
                        process.env.DATABASE_URL?.includes('vercel-storage.com');

// Usa SSL se for produção OU se for banco em nuvem
const shouldUseSSL = isProduction || isCloudDatabase;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.PG_POOL_MAX || "5"),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  ssl: shouldUseSSL
    ? {
        rejectUnauthorized: false, // Necessário para Railway e outras plataformas em nuvem
      }
    : false,
});

export const db = drizzle(pool, { schema });
