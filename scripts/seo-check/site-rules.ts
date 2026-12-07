// Adapted from product-sites packages/seo/src/check/site-rules.ts @ be352828
// Changed: sitemap accepts URLs that exist as files in dist (legacy .html pages) and rejects
// URLs that 404; forbidden URLs add *.github.io and report legacy-page hits as warnings;
// noindex/404 rules use page kinds.
/** Build-wide rules (checks 8-14 of the SEO strategy). */
import { XMLParser } from "fast-xml-parser";
import { indexablePages, isLegacyPath } from "./dist.ts";
import { resolveInternal } from "./page-rules.ts";
import { type Check, type Finding, finding, type Severity } from "./types.ts";

const xml = new XMLParser({ ignoreAttributes: true, parseTagValue: false });
const asArray = <T>(v: T | T[] | undefined): T[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];
const SITEMAP_URL_LIMIT = 50_000;

/** Rules that only make sense for production output are warnings elsewhere. */
const prodSeverity = (production: boolean): Severity => (production ? "error" : "warn");

/** Rules 8 and 9: sitemap index and urlsets agree with the indexable built pages. */
export const sitemap: Check = (ctx) => {
  const out: Finding[] = [];
  const indexFile = ["sitemap-index.xml", "sitemap.xml"].find((f) => ctx.files.has(f));
  if (!indexFile) {
    return [finding("sitemap", "sitemap-index.xml", "no sitemap-index.xml or sitemap.xml in dist")];
  }

  const fileOf = (loc: string, from: string): string | undefined => {
    let url: URL;
    try {
      url = new URL(loc);
    } catch {
      out.push(finding("sitemap", from, `<loc> "${loc}" is not an absolute URL`));
      return undefined;
    }
    if (url.protocol !== "https:" || url.host !== ctx.siteHost) {
      out.push(finding("sitemap", from, `<loc> "${loc}" is not on https://${ctx.siteHost}`));
      return undefined;
    }
    return url.pathname.slice(1);
  };

  const root = xml.parse(ctx.readText(indexFile) ?? "");
  const sitemapFiles: string[] = [];
  if (root.sitemapindex) {
    for (const s of asArray<{ loc?: string }>(root.sitemapindex.sitemap)) {
      const file = s.loc ? fileOf(s.loc, indexFile) : undefined;
      if (!file) continue;
      if (!ctx.files.has(file)) {
        out.push(finding("sitemap", indexFile, `references ${file}, which is not in dist`));
      } else sitemapFiles.push(file);
    }
  } else if (root.urlset) sitemapFiles.push(indexFile);
  else out.push(finding("sitemap", indexFile, "not a <sitemapindex> or <urlset> document"));

  const listed = new Map<string, string>(); // page URL -> sitemap file
  const lastmods: string[] = [];
  for (const file of sitemapFiles) {
    const doc = xml.parse(ctx.readText(file) ?? "");
    const urls = asArray<{ loc?: string; lastmod?: string }>(doc.urlset?.url);
    if (urls.length > SITEMAP_URL_LIMIT) {
      out.push(
        finding("sitemap", file, `${urls.length} URLs exceeds the ${SITEMAP_URL_LIMIT} limit`),
      );
    }
    for (const u of urls) {
      if (!u.loc) {
        out.push(finding("sitemap", file, "<url> without <loc>"));
        continue;
      }
      const path = fileOf(u.loc, file);
      if (path === undefined) continue;
      listed.set(u.loc, file);
      const page = ctx.pages.find((p) => p.path === `/${path}`);
      if (!page) {
        // Not an Astro page: accept it when the exact file exists in dist (legacy static
        // pages such as /privacy/x.html), otherwise it would be a 404 for crawlers.
        if (!ctx.files.has(path)) {
          out.push(finding("sitemap", file, `${u.loc} does not exist in dist (it would 404)`));
        }
      } else if (page.kind === "legacy") {
        // Legacy pages have no canonical; being present as a file is enough.
      } else if (page.noindex) {
        out.push(finding("sitemap", file, `${u.loc} is listed but the page is noindex`));
      } else {
        const canon = page.root.querySelector("link[rel=canonical]")?.getAttribute("href");
        if (canon !== u.loc) {
          out.push(finding("sitemap", file, `${u.loc} differs from the page canonical ${canon}`));
        }
      }
      if (u.lastmod) {
        lastmods.push(u.lastmod);
        if (Number.isNaN(Date.parse(u.lastmod))) {
          out.push(finding("sitemap", file, `${u.loc} has invalid lastmod "${u.lastmod}"`));
        }
      }
    }
  }

  if (listed.size === 0) {
    out.push(finding("sitemap", indexFile, "sitemap lists no URLs"));
  }
  for (const page of indexablePages(ctx)) {
    if (!listed.has(`${ctx.siteUrl}${page.path}`)) {
      out.push(finding("sitemap", page.file, "indexable page is missing from the sitemap"));
    }
  }
  if (lastmods.length > 1 && new Set(lastmods).size === 1) {
    out.push(
      finding("sitemap", indexFile, "every URL has the same lastmod (not a real signal)", "warn"),
    );
  }
  return out;
};

/** Rule 10: robots.txt exists, declares the sitemap, and does not block the site. */
export const robots: Check = (ctx) => {
  const body = ctx.readText("robots.txt");
  if (body === undefined) return [finding("robots", "robots.txt", "robots.txt is missing")];
  const out: Finding[] = [];
  const sitemapLine = body.match(/^\s*Sitemap:\s*(\S+)/im)?.[1];
  if (!sitemapLine || !/^https:\/\//i.test(sitemapLine)) {
    out.push(finding("robots", "robots.txt", "no absolute https `Sitemap:` line"));
  } else {
    try {
      const url = new URL(sitemapLine);
      if (url.host !== ctx.siteHost) {
        out.push(
          finding("robots", "robots.txt", `Sitemap host "${url.host}" is not "${ctx.siteHost}"`),
        );
      } else if (!ctx.files.has(url.pathname.slice(1))) {
        out.push(finding("robots", "robots.txt", `Sitemap ${sitemapLine} does not exist in dist`));
      }
    } catch {
      out.push(finding("robots", "robots.txt", `invalid Sitemap URL "${sitemapLine}"`));
    }
  }
  if (/^\s*Disallow:\s*\/\s*$/im.test(body)) {
    out.push(
      finding(
        "robots",
        "robots.txt",
        "`Disallow: /` blocks the whole site (is this a non-production build? build with SITE_ENV=production)",
        prodSeverity(ctx.production),
      ),
    );
  }
  return out;
};

/**
 * Rule 11: no accidental noindex. Pages that are noindex on purpose (legal placeholders,
 * 404) must stay out of the sitemap, which `sitemap` already enforces; here we catch
 * noindex on the pages that must be indexable and any X-Robots-Tag header rule.
 */
export const noindex: Check = (ctx) => {
  const out: Finding[] = [];
  const severity = prodSeverity(ctx.production);
  const roots = new Set([
    "/",
    ...ctx.locales.filter((l) => l !== ctx.defaultLocale).map((l) => `/${l}/`),
  ]);
  for (const page of ctx.pages) {
    if (page.noindex && roots.has(page.path)) {
      out.push(
        finding(
          "noindex",
          page.file,
          'home page carries <meta name="robots" content="noindex"> (non-production build? build with SITE_ENV=production)',
          severity,
        ),
      );
    }
  }
  const real = ctx.pages.filter((p) => p.kind === "page");
  if (real.length > 0 && real.every((p) => p.noindex)) {
    out.push(finding("noindex", "(all pages)", "every page is noindex", severity));
  }
  const headers = ctx.readText("_headers");
  if (headers && /^\s*X-Robots-Tag\s*:/im.test(headers)) {
    out.push(
      finding("noindex", "_headers", "X-Robots-Tag rule would apply in production", severity),
    );
  }
  return out;
};

const TEXT_EXT = /\.(html|xml|txt|json|webmanifest|js|mjs|css|svg|map)$/i;
/**
 * Preview hostnames are forbidden anywhere. Loopback hosts only where they would be followed
 * or published as a URL (href/src/content/action attributes, sitemap <loc>, JSON-LD url/@id):
 * the Reins guide legitimately documents commands such as `curl http://127.0.0.1:24543/health`.
 */
const LOOPBACK = String.raw`https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)\b`;
const FORBIDDEN = new RegExp(
  [
    String.raw`\.workers\.dev|\.pages\.dev|\.github\.io`,
    String.raw`(?:href|src|content|action)=["']?${LOOPBACK}`,
    String.raw`<loc>\s*${LOOPBACK}`,
    String.raw`"(?:url|@id|item|sameAs)"\s*:\s*"${LOOPBACK}`,
  ].join("|"),
  "i",
);

/** Rule 12: no dev or preview hostnames anywhere in text output. */
export const forbiddenUrls: Check = (ctx) => {
  const out: Finding[] = [];
  for (const file of [...ctx.files].sort()) {
    if (!(TEXT_EXT.test(file) || file === "_headers" || file === "_redirects")) continue;
    const match = ctx.readText(file)?.match(FORBIDDEN);
    if (!match) continue;
    // Legacy pages are copied byte-identical and cannot be fixed here: warn, do not fail.
    if (isLegacyPath(`/${file}`)) {
      out.push(
        finding(
          "forbidden-urls",
          file,
          `legacy static page contains "${match[0]}" (kept as is)`,
          "warn",
        ),
      );
    } else out.push(finding("forbidden-urls", file, `contains "${match[0]}"`));
  }
  return out;
};

/** Rule 13: a 404 page exists and does not canonicalise to a real page. */
export const notFoundPage: Check = (ctx) => {
  const page = ctx.pages.find((p) => p.file === "404.html");
  if (!page) return [finding("not-found", "404.html", "404.html is missing")];
  const out: Finding[] = [];
  if (page.root.querySelector("link[rel=canonical]")) {
    out.push(finding("not-found", page.file, "404 page must not have a canonical link"));
  }
  // noindex is enforced by the `utility-pages` rule.
  return out;
};

/** Rule 14: referenced favicons/manifest exist; assetlinks.json is valid JSON. */
export const favicons: Check = (ctx) => {
  const out: Finding[] = [];
  for (const page of ctx.pages.filter((p) => p.kind !== "legacy")) {
    for (const link of page.root.querySelectorAll("link[rel][href]")) {
      const rel = link.getAttribute("rel") ?? "";
      if (!/(^|\s)(icon|shortcut|apple-touch-icon|mask-icon|manifest)(\s|$)/i.test(rel)) continue;
      const href = link.getAttribute("href") ?? "";
      const result = resolveInternal(href, page, ctx);
      if (result.kind === "broken") {
        out.push(finding("favicons", page.file, `<link rel="${rel}"> "${href}": ${result.reason}`));
      }
    }
  }
  if (!ctx.files.has("favicon.ico")) {
    out.push(finding("favicons", "favicon.ico", "favicon.ico is missing from dist", "warn"));
  }
  const assetlinks = ctx.readText(".well-known/assetlinks.json");
  if (assetlinks !== undefined) {
    try {
      if (!Array.isArray(JSON.parse(assetlinks))) throw new Error("expected a JSON array");
    } catch (error) {
      out.push(
        finding("favicons", ".well-known/assetlinks.json", `invalid: ${(error as Error).message}`),
      );
    }
  }
  return out;
};

export const siteRules: Check[] = [sitemap, robots, noindex, forbiddenUrls, notFoundPage, favicons];
