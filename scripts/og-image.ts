/**
 * Regenerates the social cards public/og/<locale>.png (1200×630) from the og-card page:
 * builds it into a scratch directory under the git-ignored `.astro/` (Astro moves files
 * with rename(), so it must be on the same device as the repo), serves it and screenshots each locale with
 * reduced motion (deterministic hero still frame) in the light theme.
 *
 * Usage: node scripts/og-image.ts   (needs Chrome or the Playwright Chromium)
 */
import { execFileSync } from "node:child_process";
import { mkdir, rm } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";
import { startServer } from "./serve-dist.ts";

const root = resolve(import.meta.dirname, "..");
const outDir = join(root, ".astro", "og-card");
await rm(outDir, { recursive: true, force: true });
try {
  execFileSync("pnpm", ["exec", "astro", "build", "--outDir", outDir], {
    cwd: root,
    env: { ...process.env, OG_CARD: "1" },
    stdio: "inherit",
  });
  const server = startServer(outDir, 0);
  await new Promise((done) => server.once("listening", done));
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const browser = await chromium.launch({
    channel: process.env.PW_CHANNEL === undefined ? "chrome" : process.env.PW_CHANNEL || undefined,
  });
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
    colorScheme: "light",
  });
  await mkdir(join(root, "public/og"), { recursive: true });
  for (const locale of ["es", "en"]) {
    await page.goto(`${origin}/og-card/${locale}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(root, `public/og/${locale}.png`) });
    console.log(`public/og/${locale}.png`);
  }
  await browser.close();
  server.close();
} finally {
  await rm(outDir, { recursive: true, force: true });
}
