import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { projects } from "../shared/schema";

const { Pool } = pg;

// Use DATABASE_URL da variável de ambiente ou a URL fornecida
// Para Railway CLI: railway run npx tsx script/add-portfolio-antigo.ts
// Para local: DATABASE_URL="..." npx tsx script/add-portfolio-antigo.ts
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://postgres:ixLfaQfTSETrXtlZPmlprkJxpFjgRoib@postgres.railway.internal:5432/railway";

if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL não encontrada!");
  console.error("Use: DATABASE_URL='sua-url' npx tsx script/add-portfolio-antigo.ts");
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL.includes("railway") || DATABASE_URL.includes("postgres") ? {
    rejectUnauthorized: false,
  } : false,
});

const db = drizzle(pool);

async function addPortfolioAntigo() {
  try {
    console.log("Conectando ao banco de dados...");
    
    const newProject = {
      title: "Portfólio Profissional (Versão Antiga)",
      description: "Portfólio profissional desenvolvido como projeto anterior que serviu de base e inspiração para o portfólio atual. Desenvolvido com Clean Architecture e princípios SOLID, este projeto demonstra conhecimentos em React, TypeScript e design moderno. O projeto anterior foi fundamental para estruturar as bases arquiteturais e definir a identidade visual que posteriormente evoluiu para a versão atual do portfólio, representando uma importante etapa na evolução técnica e profissional.",
      tech: ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "React Router", "Lucide React"],
      link: "https://projeto-profissional.vercel.app",
      repo: "https://github.com/VinihAugs/projeto_profissional",
      imageUrl: "/profissional.png",
    };

    console.log("Adicionando projeto ao banco de dados...");
    const [project] = await db.insert(projects).values(newProject).returning();
    
    console.log("✅ Projeto adicionado com sucesso!");
    console.log("ID:", project.id);
    console.log("Título:", project.title);
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("❌ Erro ao adicionar projeto:", error);
    await pool.end();
    process.exit(1);
  }
}

addPortfolioAntigo();

