// Adapted from product-sites packages/seo/src/check/dist.ts @ be352828
// Changed: page kinds (legacy static pages exempt from page rules, utility pages /og/ and 404),
// `ruledPages` helper.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parse } from "node-html-parser";
import type { CheckContext, Page, PageKind } from "./types.ts";

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/** `index.html` -> `/`, `a/index.html` -> `/a/`, `404.html` -> `/404.html`. */
export function urlPathOf(file: string): string {
  if (file === "index.html") return "/";
  if (file.endsWith("/index.html")) return `/${file.slice(0, -"index.html".length)}`;
  return `/${file}`;
}

/**
 * LEGACY static pages: hand-written, store-linked legal/support pages that are copied
 * byte-identical from `public/` (their URLs are registered in App Store / Play listings, so
 * neither URL nor content may change). They carry no canonical, hreflang or h1, so they are
 * exempt from every page rule. Site rules still see them (sitemap, forbidden URLs as warnings).
 */
export const LEGACY_STATIC_PREFIXES = [
  "/privacy/",
  "/support/",
  "/terms/",
  "/child-safety/",
  "/apps/",
] as const;

/** True for any dist file (page or asset) that belongs to a legacy static area. */
export const isLegacyPath = (urlPath: string): boolean =>
  LEGACY_STATIC_PREFIXES.some((prefix) => urlPath.startsWith(prefix));

/** `/og/` (social-image render page) and 404 pages: always noindex, never in the sitemap. */
const UTILITY_PATH = /^\/(?:[a-z]{2,3}\/)?(?:og|404)\/$/;
export const isUtilityPath = (urlPath: string): boolean =>
  urlPath === "/404.html" || UTILITY_PATH.test(urlPath);

export function kindOf(urlPath: string): PageKind {
  if (isUtilityPath(urlPath)) return "utility";
  return isLegacyPath(urlPath) ? "legacy" : "page";
}

export function loadPage(file: string, html: string): Page {
  const root = parse(html);
  const noindex = root
    .querySelectorAll('meta[name="robots" i], meta[name="googlebot" i]')
    .some((m) => /noindex/i.test(m.getAttribute("content") ?? ""));
  const path = urlPathOf(file);
  return { file, path, html, root, kind: kindOf(path), noindex };
}

export interface LoadOptions {
  distDir: string;
  siteUrl: string;
  production?: boolean;
  locales?: readonly string[];
  defaultLocale?: string;
  ogImageSize?: { width: number; height: number };
}

/** Read a dist directory into a CheckContext. Throws when the directory does not exist. */
export function loadContext(options: LoadOptions): CheckContext {
  const { distDir } = options;
  if (!existsSync(distDir) || !statSync(distDir).isDirectory()) {
    throw new Error(`dist directory not found: ${distDir} (run the build first)`);
  }
  const siteUrl = options.siteUrl.replace(/\/+$/, "");
  const files = new Set(walk(distDir).map((f) => relative(distDir, f).split(sep).join("/")));
  const cache = new Map<string, string | undefined>();

  const readText = (file: string) => {
    if (!cache.has(file)) {
      cache.set(file, files.has(file) ? readFileSync(join(distDir, file), "utf8") : undefined);
    }
    return cache.get(file);
  };
  const readBytes = (file: string) =>
    files.has(file) ? new Uint8Array(readFileSync(join(distDir, file))) : undefined;

  const pages = [...files]
    .filter((f) => f.endsWith(".html"))
    .sort()
    .map((f) => loadPage(f, readText(f) ?? ""));

  return {
    distDir,
    siteUrl,
    siteHost: new URL(siteUrl).host,
    production: options.production ?? true,
    locales: options.locales ?? [],
    defaultLocale: options.defaultLocale,
    ogImageSize: options.ogImageSize ?? { width: 1200, height: 630 },
    pages,
    files,
    readText,
    readBytes,
  };
}

/** Pages that should be indexed: regular pages that are not noindex. */
export function indexablePages(ctx: CheckContext): Page[] {
  return ctx.pages.filter((p) => p.kind === "page" && !p.noindex);
}

/** Pages subject to the page rules: everything except legacy static pages. */
export function ruledPages(ctx: CheckContext): Page[] {
  return ctx.pages.filter((p) => p.kind !== "legacy");
}
