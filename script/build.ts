import { build } from "esbuild";
import { build as client } from "vite";
await client();
await build({
  entryPoints: ["server/index.ts"],
  bundle: true,
  packages: "external",
  platform: "node",
  format: "cjs",
  outfile: "dist/index.cjs",
  define: { "process.env.NODE_ENV": '"production"' },
});
