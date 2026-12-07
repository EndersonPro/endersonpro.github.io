// Adapted from product-sites packages/seo/src/check/cli.ts @ be352828
// Changed: runs under plain Node type stripping (no Bun shebang / import.meta.dir); the default
// site facts come from src/lib/seo/site-info.ts (src/site.config.ts imports images and cannot be
// loaded by Node); `--config` may point at any module exporting `site` or `siteInfo`.
/**
 * seo-check <distDir> [--site-url <url> | --config <module.ts>] [--env production]
 *
 * Validates a BUILT site (dist/) against the technical-SEO rules. It targets production
 * builds: a build made without SITE_ENV=production is noindex everywhere with
 * `Disallow: /` in robots.txt, and fails here on purpose.
 *
 * Exit codes: 0 = no errors, 1 = findings with severity error, 2 = usage/config error.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { loadContext } from "./dist.ts";
import { formatReport, runChecks } from "./run.ts";

interface SiteLike {
  siteUrl: string;
  locales?: readonly string[];
  defaultLocale?: string;
  defaultOgImage?: { width: number; height: number };
}

const DEFAULT_CONFIG = fileURLToPath(new URL("../../src/lib/seo/site-info.ts", import.meta.url));
const USAGE =
  "Usage: node scripts/seo-check/cli.ts <distDir> [--site-url <https://host>] [--config <module.ts>] [--env production]";

const parse = (args: string[]) =>
  parseArgs({
    args,
    allowPositionals: true,
    options: {
      "site-url": { type: "string" },
      config: { type: "string" },
      env: { type: "string" },
    },
  });

export async function main(argv: string[]): Promise<number> {
  let parsed: ReturnType<typeof parse>;
  try {
    parsed = parse(argv);
  } catch (error) {
    console.error(`${(error as Error).message}\n${USAGE}`);
    return 2;
  }
  const [distDir] = parsed.positionals;
  if (!distDir) {
    console.error(USAGE);
    return 2;
  }

  // --site-url alone skips locale-aware checks; otherwise load the site facts.
  let site: SiteLike | undefined;
  if (parsed.values.config || !parsed.values["site-url"]) {
    const configPath = parsed.values.config ? resolve(parsed.values.config) : DEFAULT_CONFIG;
    try {
      const mod = (await import(configPath)) as { site?: SiteLike; siteInfo?: SiteLike };
      site = mod.site ?? mod.siteInfo;
    } catch (error) {
      console.error(`cannot load site config ${configPath}: ${(error as Error).message}`);
      return 2;
    }
  }
  const siteUrl = parsed.values["site-url"] ?? site?.siteUrl;
  if (!siteUrl) {
    console.error(`no site URL: pass --site-url or --config\n${USAGE}`);
    return 2;
  }
  try {
    new URL(siteUrl);
  } catch {
    console.error(`invalid --site-url "${siteUrl}"`);
    return 2;
  }

  const env = parsed.values.env ?? "production";
  try {
    const ctx = loadContext({
      distDir: resolve(distDir),
      siteUrl,
      production: env === "production",
      ...(site?.locales ? { locales: site.locales } : {}),
      ...(site?.defaultLocale ? { defaultLocale: site.defaultLocale } : {}),
      ...(site?.defaultOgImage
        ? { ogImageSize: { width: site.defaultOgImage.width, height: site.defaultOgImage.height } }
        : {}),
    });
    const findings = runChecks(ctx);
    const report = formatReport(findings, ctx);
    const failed = findings.some((f) => f.severity === "error");
    (failed ? console.error : console.log)(report);
    return failed ? 1 : 0;
  } catch (error) {
    console.error((error as Error).message);
    return 2;
  }
}

if (import.meta.main) {
  process.exitCode = await main(process.argv.slice(2));
}
