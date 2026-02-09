import type { Express, NextFunction, Request, RequestHandler, Response } from "express";
import type { Server } from "http";
import { storage } from "./storage.js";
import { api } from "../shared/routes.js";
import { z } from "zod";
import { sendContactEmail } from "./email.js";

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
  
  app.get(api.projects.list.path, asyncHandler(async (_req, res) => {
    const projects = await storage.getProjects();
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
      const message = await storage.createMessage(input);

      // Em ambiente serverless (Vercel), não é seguro depender de "background work" após responder.
      // Então aguardamos o envio; se falhar, apenas logamos (a mensagem já foi salva no banco).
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
    await seedDatabase();
  }

  return httpServer;
}

async function seedDatabase() {
  const existingProjects = await storage.getProjects();
  if (existingProjects.length === 0) {
    await storage.createProject({
      title: "CineVision AI",
      description: "Plataforma inteligente de análise de imagens que utiliza IA para gerar prompts cinematográficos detalhados. Analisa sua imagem e fornece sugestões técnicas de câmera, iluminação e edição, além de permitir a criação de roteiros personalizados. Com base na imagem fornecida, gera prompts estruturados para produção de vídeos de marketing, campanhas publicitárias e conteúdo comercial profissional.",
      tech: ["React", "AI", "TypeScript"],
      link: "https://cinevision-ai.vercel.app",
      repo: "https://github.com/VinihAugs/Cinevision-AI",
      imageUrl: "/cinevision-ia.png"
    });
    
    await storage.createProject({
      title: "Grimório",
      description: "Sistema completo de gerenciamento de magias para Dungeons & Dragons. Permite criar sua conta, desenvolver personagens personalizados e construir um grimório digital completo, catalogando todas as magias conhecidas com suas especificações técnicas, peculiaridades e efeitos detalhados. Inclui sistema de anotações personalizadas para organização e consulta rápida durante as sessões de jogo.",
      tech: ["Node.js", "Express", "MongoDB"],
      link: "https://grimorio.onrender.com",
      repo: "https://github.com/VinihAugs/grimorio",
      imageUrl: "/grimorio.png"
    });
    
    await storage.createProject({
      title: "Node.js Educativo",
      description: "Guia educativo interativo que apresenta os conceitos fundamentais da linguagem Node.js de forma clara e objetiva. Projetado para desenvolvedores que desejam obter uma visão geral prática e compreender os conceitos essenciais antes de se aprofundar em estudos mais avançados, fornecendo uma base sólida para evolução na tecnologia.",
      tech: ["Node.js", "Express", "MongoDB/PostgreSQL"],
      link: "https://nodeprojectstudy.vercel.app",
      repo: "https://github.com/VinihAugs/Nodeproject",
      imageUrl: "/node_study.png"
    });

    await storage.createProject({
      title: "Portfólio Profissional (Versão Antiga)",
      description: "Portfólio profissional desenvolvido como projeto anterior que serviu de base e inspiração para o portfólio atual. Desenvolvido com Clean Architecture e princípios SOLID, este projeto demonstra conhecimentos avançados em React, TypeScript e design moderno. O projeto anterior foi fundamental para estruturar as bases arquiteturais e definir a identidade visual que posteriormente evoluiu para a versão atual do portfólio, representando uma importante etapa na evolução técnica e profissional.",
      tech: ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "React Router", "Lucide React"],
      link: "https://projeto-profissional.vercel.app",
      repo: "https://github.com/VinihAugs/projeto_profissional",
      imageUrl: "/profissional.png"
    });

    await storage.createProject({
      title: "PokéView - Pokédex Interativa",
      description: "Aplicação web completa e moderna para explorar o universo Pokémon, desenvolvida com tecnologias de ponta. Oferece uma experiência imersiva com busca inteligente por nome ou ID, visualização detalhada de estatísticas através de gráficos interativos, sistema de favoritos persistente com armazenamento em PostgreSQL, e interface totalmente internacionalizada (Português/Inglês). Implementa infinite scroll para carregamento eficiente de centenas de Pokémon, integração com PokeAPI para dados oficiais, e design inspirado na Pokédex clássica Game Boy. Desenvolvido com React, TypeScript, TanStack Query para gerenciamento de estado do servidor, Framer Motion para animações suaves, e Drizzle ORM para type-safe database queries.",
      tech: ["React", "TypeScript", "Vite", "Express", "PostgreSQL", "Drizzle ORM", "TanStack Query", "Framer Motion", "Recharts", "Tailwind CSS"],
      link: "https://update-pokedex.vercel.app",
      repo: "https://github.com/VinihAugs/Pokemon-Viewer",
      imageUrl: "/pokedex.png"
    });
  }
}
