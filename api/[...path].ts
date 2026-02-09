import type { IncomingMessage, ServerResponse } from "http";
import { createApp } from "../server/create-app.js";

let appPromise: Promise<Awaited<ReturnType<typeof createApp>>> | null = null;

export const config = {
  runtime: "nodejs",
};

async function getApp() {
  if (!appPromise) {
    appPromise = createApp();
  }
  return appPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    // Fast healthcheck (doesn't touch DB / Express boot)
    if (req.url === "/api/health") {
      res.statusCode = 200;
      res.setHeader("content-type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    const { app } = await getApp();
    return (app as any)(req, res);
  } catch (err: any) {
    // Prevent "crash without response" so we can see the real reason in logs/response.
    console.error("[vercel api] handler/init error:", err);
    res.statusCode = 500;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.end(
      JSON.stringify({
        message: "Serverless init failed",
        error: err?.message || String(err),
      }),
    );
  }
}


