import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end suite against the built site served with GitHub Pages semantics
 * (scripts/serve-dist.ts). Build first: `pnpm build:production && pnpm test:e2e`.
 * Adapted from product-sites packages/testing/src/config.ts @ be352828.
 */
const PORT = 4321;
const CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? 2 : undefined,
  reporter: CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // System Chrome by default (no browser download); PW_CHANNEL="" uses bundled Chromium.
    channel: process.env.PW_CHANNEL === undefined ? "chrome" : process.env.PW_CHANNEL || undefined,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chrome", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `node scripts/serve-dist.ts dist ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !CI,
  },
});
