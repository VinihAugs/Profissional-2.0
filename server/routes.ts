import type { Express, NextFunction, Request, RequestHandler, Response } from "express";
import type { Server } from "http";
import { storage } from "./storage.js";
import { api } from "../shared/routes.js";
import { projectCategorySchema } from "../shared/schema.js";
import { z } from "zod";
import { sendContactEmail } from "./email.js";
import { verifyTurnstileToken } from "./turnstile.js";

const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler => {
  return (req, res, next) => {
    void Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  const listProjectsQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).max(10_000).optional(),
    sort: z.enum(["id", "createdAt"]).optional(),
    order: z.enum(["asc", "desc"]).optional(),
    category: projectCategorySchema.optional(),
  });

  app.get(api.projects.list.path, asyncHandler(async (req, res) => {
    const parsed = listProjectsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.errors[0]?.message ?? "Invalid query params",
        field: parsed.error.errors[0]?.path?.join(".") || "query",
      });
    }

    const projects = await storage.getProjects(parsed.data);
    res.json(projects);
  }));

  app.get(api.projects.get.path, asyncHandler(async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  }));

  app.post(api.contact.create.path, asyncHandler(async (req, res) => {
    try {
      const input = api.contact.create.input.parse(req.body);
      if (input.website && input.website.trim().length > 0) {
        return res.status(400).json({ message: "Invalid submission", field: "website" });
      }

      const isProd = process.env.NODE_ENV === "production";
      const hasTurnstile = !!process.env.TURNSTILE_SECRET_KEY;
      if (isProd && hasTurnstile) {
        if (!input.turnstileToken) {
          return res.status(400).json({ message: "Captcha obrigatório", field: "turnstileToken" });
        }
        const verify = await verifyTurnstileToken({ token: input.turnstileToken, ip: req.ip });
        if (!verify.ok) {
          return res.status(400).json({ message: "Captcha inválido", field: "turnstileToken" });
        }
      }

      const { turnstileToken: _turnstileToken, website: _website, ...messageData } = input;
      const message = await storage.createMessage(messageData);

      try {
        await sendContactEmail({
          name: input.name,
          email: input.email,
          message: input.message,
        });
      } catch (error: any) {
        console.error('❌ Erro ao enviar email (não crítico, mensagem salva no banco):');
        console.error('  Erro completo:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
        console.error('  Message:', error?.message);
        console.error('  Code:', error?.code);
        console.error('  Response:', error?.response);
        console.error('  Stack:', error?.stack);
      }
      
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  }));

  const shouldSeed =
    process.env.NODE_ENV !== "production" || process.env.SEED_DATABASE === "true";
  if (shouldSeed) {
    try {
      await seedDatabase();
    } catch (err) {
      if (process.env.NODE_ENV === "production") {
        throw err;
      }
      const hint =
        "Suba o Postgres (ex.: docker compose up -d) e rode npm run db:push. " +
        "Sem banco, a API /api/* vai falhar, mas o dev server e o Vite sobem.";
      console.warn(`\n[dev] Seed do banco ignorado: ${hint}\n`, err);
    }
  }

  return httpServer;
}

async function seedDatabase() {
  const existingProjects = await storage.getProjects({ limit: 1, offset: 0 });
  if (existingProjects.length === 0) {
    await storage.createProject({
      title: "CineVision AI",
      description: "Plataforma inteligente de análise de imagens que utiliza IA para gerar prompts cinematográficos detalhados. Analisa sua imagem e fornece sugestões técnicas de câmera, iluminação e edição, além de permitir a criação de roteiros personalizados. Com base na imagem fornecida, gera prompts estruturados para produção de vídeos de marketing, campanhas publicitárias e conteúdo comercial profissional.",
      category: "technical",
      tech: ["React", "AI", "TypeScript"],
      link: "https://cinevision-ai.vercel.app",
      repo: "https://github.com/VinihAugs/Cinevision-AI",
      imageUrl: "/cinevision-ia.png"
    });
    
    await storage.createProject({
      title: "Grimório",
      description: "Sistema completo de gerenciamento de magias para Dungeons & Dragons. Permite criar sua conta, desenvolver personagens personalizados e construir um grimório digital completo, catalogando todas as magias conhecidas com suas especificações técnicas, peculiaridades e efeitos detalhados. Inclui sistema de anotações personalizadas para organização e consulta rápida durante as sessões de jogo.",
      category: "hobbies",
      tech: ["Node.js", "Express", "MongoDB"],
      link: "https://grimorio.onrender.com",
      repo: "https://github.com/VinihAugs/grimorio",
      imageUrl: "/grimorio.png"
    });
    
    await storage.createProject({
      title: "Node.js Educativo",
      description: "Guia educativo interativo que apresenta os conceitos fundamentais da linguagem Node.js de forma clara e objetiva. Projetado para desenvolvedores que desejam obter uma visão geral prática e compreender os conceitos essenciais antes de se aprofundar em estudos mais avançados, fornecendo uma base sólida para evolução na tecnologia.",
      category: "hobbies",
      tech: ["Node.js", "Express", "MongoDB/PostgreSQL"],
      link: "https://nodeprojectstudy.vercel.app",
      repo: "https://github.com/VinihAugs/Nodeproject",
      imageUrl: "/node_study.png"
    });

    await storage.createProject({
      title: "Portfólio Profissional (Versão Antiga)",
      description: "Portfólio profissional desenvolvido como projeto anterior que serviu de base e inspiração para o portfólio atual. Desenvolvido com Clean Architecture e princípios SOLID, este projeto demonstra conhecimentos avançados em React, TypeScript e design moderno. O projeto anterior foi fundamental para estruturar as bases arquiteturais e definir a identidade visual que posteriormente evoluiu para a versão atual do portfólio, representando uma importante etapa na evolução técnica e profissional.",
      category: "technical",
      tech: ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "React Router", "Lucide React"],
      link: "https://projeto-profissional.vercel.app",
      repo: "https://github.com/VinihAugs/projeto_profissional",
      imageUrl: "/profissional.png"
    });

    await storage.createProject({
      title: "PokéView - Pokédex Interativa",
      description: "Aplicação web completa e moderna para explorar o universo Pokémon, desenvolvida com tecnologias de ponta. Oferece uma experiência imersiva com busca inteligente por nome ou ID, visualização detalhada de estatísticas através de gráficos interativos, sistema de favoritos persistente com armazenamento em PostgreSQL, e interface totalmente internacionalizada (Português/Inglês). Implementa infinite scroll para carregamento eficiente de centenas de Pokémon, integração com PokeAPI para dados oficiais, e design inspirado na Pokédex clássica Game Boy. Desenvolvido com React, TypeScript, TanStack Query para gerenciamento de estado do servidor, Framer Motion para animações suaves, e Drizzle ORM para type-safe database queries.",
      category: "hobbies",
      tech: ["React", "TypeScript", "Vite", "Express", "PostgreSQL", "Drizzle ORM", "TanStack Query", "Framer Motion", "Recharts", "Tailwind CSS"],
      link: "https://update-pokedex.vercel.app",
      repo: "https://github.com/VinihAugs/Pokemon-Viewer",
      imageUrl: "/pokedex.png"
    });
  }
}
