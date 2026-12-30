import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    launchOptions: {
      executablePath: process.env.CHROME_PATH,
      args: ["--disable-webgl"],
    },
    contextOptions: { reducedMotion: "reduce" },
  },
  webServer: [
    {
      command: "npm run preview -- --strictPort",
      url: "http://127.0.0.1:4173",
    },
    {
      command: "npx vite --host 127.0.0.1 --port 4174 --strictPort",
      env: { VITE_TURNSTILE_SITE_KEY: "mock" },
      url: "http://127.0.0.1:4174",
    },
  ],
});
