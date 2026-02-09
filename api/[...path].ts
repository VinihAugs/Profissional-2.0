import type { IncomingMessage, ServerResponse } from "http";
import { createApp } from "../server/create-app";

let appPromise: Promise<Awaited<ReturnType<typeof createApp>>> | null = null;

async function getApp() {
  if (!appPromise) {
    appPromise = createApp();
  }
  return appPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const { app } = await getApp();
  return (app as any)(req, res);
}


