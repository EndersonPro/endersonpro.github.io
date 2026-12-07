// Adapted from product-sites packages/seo/src/check/types.ts @ be352828
// Changed: Page.kind (page | legacy | utility) so legacy and utility pages get their own rules.
import type { HTMLElement } from "node-html-parser";

export type Severity = "error" | "warn";

/** One problem found in the built output. `file` is relative to the dist directory. */
export interface Finding {
  rule: string;
  severity: Severity;
  file: string;
  message: string;
}

export type PageKind = "page" | "legacy" | "utility";

export interface Page {
  /** Path relative to dist, posix separators: `es/index.html`. */
  file: string;
  /** URL path the file is served at: `/es/`. `404.html` stays `/404.html`. */
  path: string;
  html: string;
  root: HTMLElement;
  /** `legacy`: hand-written store-linked static page; `utility`: `/og/` and 404 pages; else `page`. */
  kind: PageKind;
  /** `<meta name="robots|googlebot">` contains `noindex`. */
  noindex: boolean;
}

export interface CheckContext {
  distDir: string;
  /** Production origin without trailing slash: `https://endersonvizc.dev`. */
  siteUrl: string;
  siteHost: string;
  /** Production-only rules (noindex, robots) are errors when true, warnings otherwise. */
  production: boolean;
  /** Known locales (optional; enables locale-aware checks). Default locale first. */
  locales: readonly string[];
  defaultLocale: string | undefined;
  /** Expected OG image size. */
  ogImageSize: { width: number; height: number };
  pages: Page[];
  /** Every file under dist, relative posix paths. */
  files: Set<string>;
  /** Read a dist file as text (cached). Returns undefined when missing. */
  readText(file: string): string | undefined;
  /** Read a dist file as bytes. Returns undefined when missing. */
  readBytes(file: string): Uint8Array | undefined;
}

export type Check = (ctx: CheckContext) => Finding[];

export function finding(
  rule: string,
  file: string,
  message: string,
  severity: Severity = "error",
): Finding {
  return { rule, severity, file, message };
}
