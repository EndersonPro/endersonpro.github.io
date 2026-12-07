/**
 * Adapted from product-sites packages/seo/src/check/test-utils.ts @ be352828
 * Changed: Node-only (no Bun), es default locale unprefixed + en under /en/, legacy and
 * utility pages in the good fixture, temp dirs created with fs.mkdtemp outside the repo.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { loadContext } from "../../../scripts/seo-check/dist.ts";
import { runChecks } from "../../../scripts/seo-check/run.ts";
import type { CheckContext, Finding } from "../../../scripts/seo-check/types.ts";

export const SITE = "https://endersonvizc.dev";

export type Files = Record<string, string | Uint8Array>;

/** Smallest PNG whose IHDR carries the given size (enough for image-size). */
export function png(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  const view = new DataView(bytes.buffer);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  view.setUint32(8, 13);
  bytes.set([0x49, 0x48, 0x44, 0x52], 12);
  view.setUint32(16, width);
  view.setUint32(20, height);
  bytes.set([8, 6, 0, 0, 0], 24);
  return bytes;
}

interface PageOptions {
  path: string;
  lang?: string;
  title?: string;
  description?: string;
  noindex?: boolean;
  canonical?: boolean;
  alternates?: [string, string][];
  extraHead?: string;
  body?: string;
  jsonLdType?: string;
}

export function page(o: PageOptions): string {
  const url = `${SITE}${o.path}`;
  const title = o.title ?? `Title ${o.path}`;
  const description = o.description ?? `Description ${o.path}`;
  const alternates = (o.alternates ?? [])
    .map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}">`)
    .join("");
  return `<!doctype html><html lang="${o.lang ?? "es"}"><head><meta charset="utf-8">
<title>${title}</title><meta name="description" content="${description}">
${o.noindex ? '<meta name="robots" content="noindex, nofollow">' : ""}
${o.canonical === false ? "" : `<link rel="canonical" href="${url}">`}${alternates}
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og/es.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${SITE}/og/es.png">
<link rel="icon" href="/favicon.ico">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"${o.jsonLdType ?? "WebSite"}","name":"Example","url":"${url}"}</script>
${o.extraHead ?? ""}</head><body><main id="main"><h1>Heading ${o.path}</h1>${o.body ?? '<a href="/">Home</a> <a href="/en/">EN</a>'}</main></body></html>`;
}

/** A bilingual (es at /, en at /en/) production dist that passes every rule. */
export function goodDist(): Files {
  const alternates: [string, string][] = [
    ["es", `${SITE}/`],
    ["en", `${SITE}/en/`],
    ["x-default", `${SITE}/`],
  ];
  return {
    "index.html": page({ path: "/", alternates }),
    "en/index.html": page({ path: "/en/", lang: "en", alternates }),
    "og/index.html": page({ path: "/og/", noindex: true, canonical: false }),
    "404.html": page({ path: "/404.html", noindex: true, canonical: false }),
    // Legacy hand-written pages: no canonical, no hreflang, no h1.
    "privacy/reins.html":
      '<!doctype html><html lang="en"><head><title>Privacy</title></head><body><p>Policy</p></body></html>',
    "og/es.png": png(1200, 630),
    "favicon.ico": "ico",
    "robots.txt": `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap-index.xml\n`,
    "sitemap-index.xml": `<?xml version="1.0"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${SITE}/sitemap-0.xml</loc></sitemap></sitemapindex>`,
    "sitemap-0.xml": `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}/</loc></url><url><loc>${SITE}/en/</loc></url><url><loc>${SITE}/privacy/reins.html</loc></url></urlset>`,
  };
}

export function writeDist(files: Files): string {
  const dir = mkdtempSync(join(tmpdir(), "seo-check-"));
  for (const [name, content] of Object.entries(files)) {
    const full = join(dir, name);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

export const removeDist = (dir: string) => rmSync(dir, { recursive: true, force: true });

/** Build a context from fixture files, run `fn`, then clean up. */
export function withDist<T>(
  files: Files,
  fn: (ctx: CheckContext, dir: string) => T,
  options: { production?: boolean } = {},
): T {
  const dir = writeDist(files);
  try {
    const ctx = loadContext({
      distDir: dir,
      siteUrl: SITE,
      locales: ["es", "en"],
      defaultLocale: "es",
      ...options,
    });
    return fn(ctx, dir);
  } finally {
    removeDist(dir);
  }
}

export function check(files: Files, options?: { production?: boolean }): Finding[] {
  return withDist(files, (ctx) => runChecks(ctx), options);
}

/** `severity:rule:file: message` lines for compact assertions. */
export const lines = (findings: Finding[]) =>
  findings.map((f) => `${f.severity}:${f.rule}:${f.file}: ${f.message}`);
