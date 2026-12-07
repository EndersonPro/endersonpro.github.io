// Adapted from product-sites packages/seo/src/check/page-rules.ts @ be352828
// Changed: ProfilePage in the JSON-LD allowlist; legacy static pages skipped via `ruledPages`;
// new `utilityPages` rule (/og/ and 404 pages must be noindex, 404 has no canonical).
/**
 * Per-page rules (checks 1-7 of the SEO strategy). Each rule is a pure function of
 * the loaded dist and returns findings; none touches the network or the filesystem
 * beyond the read helpers on the context.
 */
import { imageSize } from "image-size";
import { indexablePages, ruledPages } from "./dist.ts";
import { type Check, type CheckContext, type Finding, finding, type Page } from "./types.ts";

const JSON_LD_TYPES = new Set([
  "WebSite",
  "WebPage",
  "Organization",
  "Person",
  "ProfilePage",
  "SoftwareApplication",
  "MobileApplication",
  "WebApplication",
  "BreadcrumbList",
  "ListItem",
  "Offer",
  "AggregateRating",
  "ImageObject",
  "Article",
  "BlogPosting",
  "TechArticle",
  "FAQPage",
  "Question",
  "Answer",
  "HowTo",
  "HowToStep",
  "ItemList",
]);

const text = (page: Page, selector: string) =>
  page.root.querySelectorAll(selector).map((n) => n.text.trim());
const attr = (page: Page, selector: string, name: string) =>
  page.root.querySelectorAll(selector).map((n) => (n.getAttribute(name) ?? "").trim());

/** Locale a path belongs to: first segment when it is a non-default locale. */
export function localeOf(path: string, ctx: CheckContext): string | undefined {
  if (ctx.locales.length === 0) return undefined;
  const first = path.split("/")[1] ?? "";
  if (first !== ctx.defaultLocale && ctx.locales.includes(first)) return first;
  return ctx.defaultLocale;
}

/** Rule 1: exactly one title, meta description, canonical and h1 per indexable page. */
export const singletons: Check = (ctx) => {
  const out: Finding[] = [];
  for (const page of indexablePages(ctx)) {
    const required: [string, string, string[]][] = [
      ["<title>", "title", text(page, "head title")],
      [
        "meta description",
        "meta[name=description]",
        attr(page, "meta[name=description]", "content"),
      ],
      ["canonical link", "link[rel=canonical]", attr(page, "link[rel=canonical]", "href")],
      ["<h1>", "h1", text(page, "h1")],
    ];
    for (const [label, , values] of required) {
      if (values.length !== 1) {
        out.push(
          finding("singletons", page.file, `expected exactly one ${label}, found ${values.length}`),
        );
      } else if (!values[0]) {
        out.push(finding("singletons", page.file, `${label} is empty`));
      }
    }
  }
  return out;
};

/** Rule 2: canonical is absolute, https, on the production host, and self-referencing. */
export const canonical: Check = (ctx) => {
  const out: Finding[] = [];
  for (const page of indexablePages(ctx)) {
    const [href] = attr(page, "link[rel=canonical]", "href");
    if (!href) continue; // reported by `singletons`
    let url: URL;
    try {
      url = new URL(href);
    } catch {
      out.push(finding("canonical", page.file, `canonical "${href}" is not an absolute URL`));
      continue;
    }
    if (!/^https?:\/\//i.test(href)) {
      out.push(finding("canonical", page.file, `canonical "${href}" must be absolute`));
    } else if (url.protocol !== "https:") {
      out.push(finding("canonical", page.file, `canonical "${href}" must use https`));
    }
    if (url.host !== ctx.siteHost) {
      out.push(
        finding("canonical", page.file, `canonical host "${url.host}" is not "${ctx.siteHost}"`),
      );
    } else if (url.href !== `${ctx.siteUrl}${page.path}`) {
      out.push(
        finding(
          "canonical",
          page.file,
          `canonical "${href}" is not self-referencing (expected ${ctx.siteUrl}${page.path})`,
        ),
      );
    }
  }
  return out;
};

/** Rule 3a: `<html lang>` present and matching the locale (when locales are known). */
export const htmlLang: Check = (ctx) => {
  const out: Finding[] = [];
  for (const page of ruledPages(ctx)) {
    const lang = page.root.querySelector("html")?.getAttribute("lang")?.trim();
    if (!lang) {
      out.push(finding("html-lang", page.file, "<html> has no lang attribute"));
      continue;
    }
    const expected = localeOf(page.path, ctx);
    if (expected && page.file !== "404.html" && lang !== expected) {
      out.push(
        finding(
          "html-lang",
          page.file,
          `<html lang="${lang}"> but the path is locale "${expected}"`,
        ),
      );
    }
  }
  return out;
};

/** Rule 3b: titles and descriptions are unique across indexable pages. */
export const uniqueMeta: Check = (ctx) => {
  const out: Finding[] = [];
  for (const [rule, getter] of [
    ["unique-title", (p: Page) => text(p, "head title")[0]],
    ["unique-description", (p: Page) => attr(p, "meta[name=description]", "content")[0]],
  ] as const) {
    const seen = new Map<string, string>();
    for (const page of indexablePages(ctx)) {
      const value = getter(page);
      if (!value) continue;
      const first = seen.get(value);
      if (first) {
        out.push(
          finding(
            rule,
            page.file,
            `${rule.replace("unique-", "")} duplicates ${first}: "${value}"`,
          ),
        );
      } else seen.set(value, page.file);
    }
  }
  return out;
};

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function* jsonLdNodes(value: unknown): Generator<Json> {
  if (Array.isArray(value)) for (const v of value) yield* jsonLdNodes(v);
  else if (isObject(value)) {
    yield value;
    for (const [key, v] of Object.entries(value)) if (key !== "@context") yield* jsonLdNodes(v);
  }
}

/** Rule 4: JSON-LD parses, nodes have an allowed @type, no aggregateRating without a count. */
export const jsonLd: Check = (ctx) => {
  const out: Finding[] = [];
  for (const page of indexablePages(ctx)) {
    for (const script of page.root.querySelectorAll('script[type="application/ld+json"]')) {
      let data: unknown;
      try {
        data = JSON.parse(script.rawText);
      } catch (error) {
        out.push(
          finding("json-ld", page.file, `JSON-LD does not parse: ${(error as Error).message}`),
        );
        continue;
      }
      for (const node of jsonLdNodes(data)) {
        const type = node["@type"];
        if (type === undefined) {
          // Nested plain values (e.g. address parts) legitimately lack @type; only flag roots.
          if (node["@context"] !== undefined) {
            out.push(finding("json-ld", page.file, "JSON-LD node has @context but no @type"));
          }
          continue;
        }
        for (const t of Array.isArray(type) ? type : [type]) {
          if (typeof t !== "string" || !JSON_LD_TYPES.has(t)) {
            out.push(
              finding("json-ld", page.file, `JSON-LD @type "${String(t)}" is not in the allowlist`),
            );
          }
        }
        const types = (Array.isArray(type) ? type : [type]) as string[];
        if (types.includes("SoftwareApplication") || types.includes("MobileApplication")) {
          if (!node.name)
            out.push(finding("json-ld", page.file, "SoftwareApplication has no name"));
          const offers = node.offers;
          if (isObject(offers) && offers.price === undefined) {
            out.push(finding("json-ld", page.file, "SoftwareApplication offers has no price"));
          }
        }
        if (node.aggregateRating !== undefined) {
          const rating = node.aggregateRating;
          if (
            !isObject(rating) ||
            (rating.ratingCount === undefined && rating.reviewCount === undefined)
          ) {
            out.push(
              finding(
                "json-ld",
                page.file,
                "aggregateRating without ratingCount (fabricated rating risk)",
              ),
            );
          }
        }
      }
    }
  }
  return out;
};

/** Rule 5: Open Graph and Twitter tags complete; og:image exists at 1200x630. */
export const social: Check = (ctx) => {
  const out: Finding[] = [];
  for (const page of indexablePages(ctx)) {
    const meta = (selector: string) => attr(page, selector, "content")[0];
    const required: [string, string | undefined][] = [
      ["og:title", meta('meta[property="og:title"]')],
      ["og:description", meta('meta[property="og:description"]')],
      ["og:type", meta('meta[property="og:type"]')],
      ["og:url", meta('meta[property="og:url"]')],
      ["og:image", meta('meta[property="og:image"]')],
      ["twitter:card", meta('meta[name="twitter:card"]')],
      ["twitter:title", meta('meta[name="twitter:title"]')],
      ["twitter:description", meta('meta[name="twitter:description"]')],
      ["twitter:image", meta('meta[name="twitter:image"]')],
    ];
    for (const [name, value] of required) {
      if (!value) out.push(finding("social", page.file, `missing ${name}`));
    }
    const image = required.find(([n]) => n === "og:image")?.[1];
    if (!image) continue;
    let url: URL;
    try {
      url = new URL(image);
    } catch {
      out.push(finding("social", page.file, `og:image "${image}" is not an absolute URL`));
      continue;
    }
    if (url.host !== ctx.siteHost) continue; // external image: cannot verify offline
    const file = decodeURIComponent(url.pathname.slice(1));
    const bytes = ctx.readBytes(file);
    if (!bytes) {
      out.push(finding("social", page.file, `og:image file "${file}" does not exist in dist`));
      continue;
    }
    try {
      const { width, height } = imageSize(bytes);
      const want = ctx.ogImageSize;
      if (width !== want.width || height !== want.height) {
        out.push(
          finding(
            "social",
            page.file,
            `og:image is ${width}x${height}, expected ${want.width}x${want.height}`,
          ),
        );
      }
    } catch {
      out.push(finding("social", page.file, `og:image "${file}" is not a readable image`));
    }
  }
  return out;
};

const HREFLANG = /^(x-default|[a-z]{2,3}(-[A-Za-z0-9]{2,8})*)$/;

/** Rule 6: hreflang is self-referencing, reciprocal, has x-default and valid targets. */
export const hreflang: Check = (ctx) => {
  const out: Finding[] = [];
  const indexable = indexablePages(ctx);
  const byUrl = new Map(indexable.map((p) => [`${ctx.siteUrl}${p.path}`, p]));
  const alternatesOf = (page: Page) =>
    page.root
      .querySelectorAll("link[rel=alternate][hreflang]")
      .map((l) => ({ lang: l.getAttribute("hreflang") ?? "", href: l.getAttribute("href") ?? "" }));

  for (const page of indexable) {
    const alternates = alternatesOf(page);
    if (alternates.length === 0) {
      if (ctx.locales.length > 1) {
        out.push(
          finding("hreflang", page.file, "multilingual site but the page has no hreflang links"),
        );
      }
      continue;
    }
    const self = `${ctx.siteUrl}${page.path}`;
    for (const { lang, href } of alternates) {
      if (!HREFLANG.test(lang))
        out.push(finding("hreflang", page.file, `invalid hreflang "${lang}"`));
      const target = byUrl.get(href);
      if (!target) {
        out.push(
          finding(
            "hreflang",
            page.file,
            `hreflang="${lang}" target ${href} is not an indexable built page`,
          ),
        );
        continue;
      }
      const back = alternatesOf(target).some((a) => a.href === self);
      if (!back) {
        out.push(
          finding(
            "hreflang",
            page.file,
            `not reciprocal: ${target.file} does not link back to ${self}`,
          ),
        );
      }
    }
    if (!alternates.some((a) => a.href === self)) {
      out.push(finding("hreflang", page.file, "hreflang set does not include the page itself"));
    }
    if (!alternates.some((a) => a.lang === "x-default")) {
      out.push(finding("hreflang", page.file, "hreflang set has no x-default"));
    }
  }
  return out;
};

const FAVICON_REL = /(^|\s)(icon|shortcut|apple-touch-icon|mask-icon|manifest)(\s|$)/i;

/** Resolve an href found in `page` to a dist file, or a reason it is broken. */
export function resolveInternal(
  href: string,
  page: Page,
  ctx: CheckContext,
): { kind: "external" | "ok" } | { kind: "broken" | "non-canonical"; reason: string } {
  if (/^(mailto:|tel:|data:|javascript:|#)/i.test(href) || href.startsWith("//")) {
    return { kind: "external" };
  }
  let url: URL;
  try {
    url = new URL(href, `${ctx.siteUrl}${page.path === "/404.html" ? "/" : page.path}`);
  } catch {
    return { kind: "broken", reason: "unparseable URL" };
  }
  if (url.host !== ctx.siteHost) return { kind: "external" };
  const path = decodeURIComponent(url.pathname);
  if (path.endsWith("/")) {
    return ctx.files.has(`${path.slice(1)}index.html`)
      ? { kind: "ok" }
      : { kind: "broken", reason: "no such page in dist" };
  }
  if (ctx.files.has(path.slice(1))) return { kind: "ok" };
  if (ctx.files.has(`${path.slice(1)}/index.html`)) {
    return { kind: "non-canonical", reason: `use the trailing-slash form "${path}/"` };
  }
  return { kind: "broken", reason: "no such file in dist" };
}

/** Rule 7: internal links and assets resolve to dist and use the canonical slash form. */
export const internalLinks: Check = (ctx) => {
  const out: Finding[] = [];
  for (const page of ruledPages(ctx)) {
    const refs: [string, string][] = [];
    for (const el of page.root.querySelectorAll("a[href], img[src], script[src], source[src]")) {
      const value = el.getAttribute("href") ?? el.getAttribute("src");
      if (value) refs.push([el.tagName.toLowerCase(), value]);
    }
    for (const el of page.root.querySelectorAll("link[href]")) {
      // Icons and manifests are reported by the `favicons` rule.
      if (FAVICON_REL.test(el.getAttribute("rel") ?? "")) continue;
      if (/canonical|alternate/i.test(el.getAttribute("rel") ?? "")) continue;
      refs.push(["link", el.getAttribute("href") ?? ""]);
    }
    for (const [tag, href] of refs) {
      const result = resolveInternal(href, page, ctx);
      if (result.kind === "broken" || result.kind === "non-canonical") {
        out.push(finding("internal-links", page.file, `<${tag}> "${href}": ${result.reason}`));
      }
    }
    for (const el of page.root.querySelectorAll("a[href^='#']")) {
      const id = (el.getAttribute("href") ?? "").slice(1);
      if (id && !page.root.querySelector(`[id="${id.replace(/"/g, '\\"')}"]`)) {
        out.push(finding("internal-links", page.file, `anchor "#${id}" has no matching id`));
      }
    }
  }
  return out;
};

/**
 * Rule 8: utility pages (`/og/`, 404) must be noindex; a 404 page must not canonicalise to a
 * real page. Their absence from the sitemap is enforced by `sitemap` (noindex pages are rejected).
 */
export const utilityPages: Check = (ctx) => {
  const out: Finding[] = [];
  for (const page of ctx.pages.filter((p) => p.kind === "utility")) {
    if (!page.noindex) {
      out.push(finding("utility-pages", page.file, "utility page (/og/ or 404) must be noindex"));
    }
    if (page.root.querySelector("link[rel=canonical]")) {
      out.push(finding("utility-pages", page.file, "utility page must not have a canonical link"));
    }
  }
  return out;
};

export const pageRules: Check[] = [
  singletons,
  canonical,
  htmlLang,
  uniqueMeta,
  jsonLd,
  social,
  hreflang,
  internalLinks,
  utilityPages,
];
