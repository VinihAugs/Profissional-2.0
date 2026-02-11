import "dotenv/config";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { projects } from "../shared/schema.js";

function normalize(value: string) {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function inferCategory(title: string): "technical" | "hobbies" {
  const n = normalize(title);

  const hobbies = [
    "grimorio",
    "node.js educativo",
    "nodejs educativo",
    "pokeview",
    "pokedex",
    "cinescope",
  ];

  if (hobbies.some((m) => n.includes(m))) return "hobbies";
  return "technical";
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required");

  const { Pool } = pg;
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: { rejectUnauthorized: false },
    max: 1,
  });

  const db = drizzle(pool);

  const all = await db.select({ id: projects.id, title: projects.title }).from(projects);
  let updated = 0;

  for (const p of all) {
    const category = inferCategory(p.title);
    await db.update(projects).set({ category }).where(eq(projects.id, p.id));
    updated++;
  }

  await pool.end();
  console.log(`Backfill concluído: ${updated} projeto(s) atualizados.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


