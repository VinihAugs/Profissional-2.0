import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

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

  // Seed data function
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingProjects = await storage.getProjects();
  if (existingProjects.length === 0) {
    await storage.createProject({
      title: "Neon Commerce",
      description: "A futuristic e-commerce platform with 3D product previews and real-time inventory tracking.",
      tech: ["React", "Three.js", "Node.js", "PostgreSQL"],
      link: "#",
      repo: "#",
      imageUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=800"
    });
    
    await storage.createProject({
      title: "Cyber Analytics",
      description: "Data visualization dashboard with WebGL charts and real-time streaming data processing.",
      tech: ["Next.js", "D3.js", "WebGL", "TypeScript"],
      link: "#",
      repo: "#",
      imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800"
    });

    await storage.createProject({
      title: "Flow State",
      description: "Productivity application featuring smooth GSAP animations and drag-and-drop interfaces.",
      tech: ["Vue.js", "GSAP", "Firebase", "Tailwind"],
      link: "#",
      repo: "#",
      imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800"
    });
  }
}
