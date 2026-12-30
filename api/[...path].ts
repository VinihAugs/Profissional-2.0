import type { IncomingMessage, ServerResponse } from "node:http";
import { createApp } from "../server/create-app.js";
let pending: ReturnType<typeof createApp> | undefined;
export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  try {
    pending ??= createApp().catch((error) => {
      pending = undefined;
      throw error;
    });
    const { app } = await pending;
    app(req, res);
  } catch {
    if (!res.headersSent) {
      res.writeHead(503, { "content-type": "application/json" });
      res.end('{"code":"unavailable"}');
    } else res.end();
  }
}
