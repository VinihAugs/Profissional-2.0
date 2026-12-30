import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
export default defineConfig({
  plugins: [react()],
  root: "client",
  resolve: { alias: { "@shared": path.resolve("shared") } },
  build: { outDir: path.resolve("dist/public"), emptyOutDir: true },
  server: { fs: { deny: ["**/.*"] } },
});
