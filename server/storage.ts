import { db } from "./db.js";
import {
  messages,
  projects,
  type InsertMessage,
  type InsertProject,
  type Message,
  type Project
} from "../shared/schema.js";
import { asc, desc, eq } from "drizzle-orm";

export interface IStorage {
  getProjects(opts?: {
    limit?: number;
    offset?: number;
    sort?: "id" | "createdAt";
    order?: "asc" | "desc";
    category?: "technical" | "hobbies";
  }): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createMessage(message: InsertMessage): Promise<Message>;
  createProject(project: InsertProject): Promise<Project>;
}

export class DatabaseStorage implements IStorage {
  async getProjects(opts?: {
    limit?: number;
    offset?: number;
    sort?: "id" | "createdAt";
    order?: "asc" | "desc";
    category?: "technical" | "hobbies";
  }): Promise<Project[]> {
    const limit = opts?.limit ?? 50;
    const offset = opts?.offset ?? 0;
    const sort = opts?.sort ?? "id";
    const order = opts?.order ?? "asc";

    const sortCol = sort === "createdAt" ? projects.createdAt : projects.id;
    const sortExpr = order === "desc" ? desc(sortCol) : asc(sortCol);

    const base = db.select().from(projects);
    const withWhere = opts?.category ? base.where(eq(projects.category, opts.category)) : base;

    try {
      return await withWhere.orderBy(sortExpr).limit(limit).offset(offset);
    } catch (err: any) {
      // Transição segura: se o banco ainda não tiver a coluna `category`, não derrube a API.
      // Postgres: undefined_column = 42703
      if (opts?.category && err?.code === "42703") {
        return await base.orderBy(sortExpr).limit(limit).offset(offset);
      }
      throw err;
    }
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(insertMessage).returning();
    return message;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }
}

export const storage = new DatabaseStorage();
