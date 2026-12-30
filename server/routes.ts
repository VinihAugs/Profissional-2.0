import type { Express } from "express";
import { z } from "zod";
import { catalog } from "../shared/catalog.js";
import { contact } from "../shared/routes.js";
import { save } from "./storage.js";
import { verify } from "./turnstile.js";
import { notify } from "./email.js";
export const services = {
  save,
  verify,
  notify,
  configured: () =>
    Boolean(
      process.env.DATABASE_URL &&
      process.env.TURNSTILE_SECRET_KEY &&
      process.env.TURNSTILE_HOSTNAME,
    ),
};
const cards = catalog.map(
  ({ id, slug, title, summary, tech, link, repo, imageUrl }) => ({
    id,
    slug,
    title,
    description: summary[0],
    category: "technical",
    tech,
    link,
    repo,
    imageUrl,
    createdAt: null,
  }),
);
const query = z
  .object({
    limit: z
      .string()
      .regex(/^[1-9]\d?$|^100$/)
      .optional(),
    offset: z
      .string()
      .regex(/^\d{1,4}$|^10000$/)
      .optional(),
    category: z.enum(["technical", "hobbies"]).optional(),
    sort: z.enum(["id", "createdAt"]).optional(),
    order: z.enum(["asc", "desc"]).optional(),
  })
  .strict();
export function registerRoutes(app: Express, deps: typeof services) {
  app.get("/api/health", (_, res) => {
    res.json({ ok: true });
  });
  app.get("/api/projects", (req, res) => {
    const parsed = query.safeParse(req.query);
    if (!parsed.success) return void res.status(400).json({ code: "invalid" });
    const { offset = "0", limit = "50", order, category } = parsed.data;
    const data = order === "desc" ? [...cards].reverse() : cards;
    res.json(
      category === "hobbies" ? [] : data.slice(+offset, +offset + +limit),
    );
  });
  app.get("/api/projects/:id", (req, res) => {
    if (!/^[1-9]\d{0,8}$/.test(req.params.id) || Object.keys(req.query).length)
      return void res.status(400).json({ code: "invalid" });
    const item = cards.find((p) => p.id === Number(req.params.id));
    res.status(item ? 200 : 404).json(item ?? { code: "missing" });
  });
  app.post("/api/contact", async (req, res) => {
    if (!req.is("application/json"))
      return void res.status(415).json({ code: "invalid" });
    const parsed = contact.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ code: "invalid" });
    // Vercel may provide a pre-parsed body. Serialize only the validated flat shape.
    if (Buffer.byteLength(JSON.stringify(req.body)) > 16384)
      return void res.status(413).json({ code: "invalid" });
    if (!deps.configured())
      return void res.status(503).json({ code: "unavailable" });
    const { turnstileToken, name, email, message } = parsed.data;
    const data = { name, email, message };
    try {
      if (!(await deps.verify(turnstileToken)))
        return void res.status(403).json({ code: "captcha" });
      await deps.save(data);
    } catch {
      return void res.status(503).json({ code: "unavailable" });
    }
    try {
      await deps.notify(data);
    } catch {
      console.warn("Notification failed after persistence");
    }
    res.status(201).json({ saved: true });
  });
  app.use("/api", (_, res) => {
    res.status(404).json({ code: "missing" });
  });
}
