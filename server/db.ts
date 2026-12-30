import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw Error("Database unavailable");
const url = new URL(connectionString);
if (process.env.NODE_ENV === "production") {
  for (const key of ["ssl", "sslmode", "sslcert", "sslkey", "sslrootcert"])
    url.searchParams.delete(key);
}
const pool = new pg.Pool({
  connectionString: url.href,
  max: Math.min(5, Math.max(1, Number(process.env.PG_POOL_MAX) || 2)),
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 3000,
  statement_timeout: 4000,
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: true }
      : undefined,
});
pool.on("error", () => console.error("Database connection lost"));
export const db = drizzle(pool);
