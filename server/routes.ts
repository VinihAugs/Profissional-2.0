import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { sendContactEmail } from "./email";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.projects.list.path, async (req, res) => {
    const projects = await storage.getProjects();
    res.json(projects);
  });

  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  });

  app.post(api.contact.create.path, async (req, res) => {
    try {
      const input = api.contact.create.input.parse(req.body);
      const message = await storage.createMessage(input);
      
      sendContactEmail({
        name: input.name,
        email: input.email,
        message: input.message,
      }).catch((error) => {
        console.error('Erro ao enviar email (não crítico):', error);
      });
      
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
  });

  await seedDatabase();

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
      title: "Calamidade",
      description: "Aplicação web moderna com recursos avançados",
      tech: ["React", "TypeScript", "Vite"],
      link: "https://calamidade.vercel.app",
      repo: "#",
      imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800"
    });

    await storage.createProject({
      title: "The Hogwarts Archive",
      description: "Plataforma dedicada ao universo de Harry Potter, oferecendo uma coleção abrangente de informações sobre personagens, feitiços e muito mais",
      tech: ["React", "TypeScript", "Next.js"],
      link: "https://hppage.vercel.app",
      repo: "#",
      imageUrl: "https://images.unsplash.com/photo-1606041008023-472dfb5e530f?auto=format&fit=crop&q=80&w=800"
    });
  }
}
