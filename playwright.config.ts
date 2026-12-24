import { defineConfig } from "@playwright/test";
const url = `http://localhost:${process.env.PORT ?? 3180}`;
export default defineConfig({
  testDir: "tests/e2e", timeout: 30000, workers: 3, fullyParallel: true, reporter: "line",
  use: { baseURL: process.env.BASE_URL ?? url },
  projects: [{ name: "phone", use: { viewport: { width: 375, height: 812 }, hasTouch: true } }, { name: "desk", use: { viewport: { width: 1440, height: 900 } } }],
  // The export in out/ must exist: run `npm run build` first.
  webServer: process.env.BASE_URL ? undefined : { command: "node scripts/serve.mjs", url, reuseExistingServer: true },
});
