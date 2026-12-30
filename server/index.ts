import { createApp, log } from "./create-app";
import { serveStatic } from "./static";
async function start() {
  const { app, httpServer } = await createApp();
  if (process.env.NODE_ENV === "production") serveStatic(app);
  else await (await import("./vite")).setupVite(httpServer, app);
  const port = Number(process.env.PORT || 5000);
  httpServer.listen(port, process.env.HOST || "127.0.0.1", () =>
    log("Listening on " + port),
  );
}
void start();
