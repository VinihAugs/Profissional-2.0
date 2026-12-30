import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { createServer } from "node:http";
import { services, registerRoutes } from "./routes.js";
export const log = console.log;
export async function createApp(deps = services) {
  const app = express();
  if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
  const cf = "https://challenges.cloudflare.com";
  app.use(
    helmet({
      contentSecurityPolicy:
        process.env.NODE_ENV === "production"
          ? {
              directives: {
                scriptSrc: ["'self'", cf],
                frameSrc: [cf],
                connectSrc: ["'self'", cf],
                upgradeInsecureRequests: null,
              },
            }
          : false,
    }),
  );
  const limit = (max: number) =>
    rateLimit({
      windowMs: 900000,
      max,
      standardHeaders: true,
      legacyHeaders: false,
      message: { code: "rate" },
    });
  app.use("/api", limit(100));
  app.use("/api/contact", limit(5));
  app.use(express.json({ limit: "16kb" }));
  registerRoutes(app, deps);
  const errors: ErrorRequestHandler = (err, _req, res, _next) => {
    res
      .status(err.status === 413 ? 413 : err.status === 400 ? 400 : 500)
      .json({ code: "request_failed" });
  };
  app.use(errors);
  return { app, httpServer: createServer(app) };
}
