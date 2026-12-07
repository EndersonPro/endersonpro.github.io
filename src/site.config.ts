// Adapted from the per-app `src/site.config.ts` pattern of product-sites (validated by
// `defineSiteConfig` from packages/seo @ be352828). Changed: personal site, no `app`.
import en from "../messages/en.json";
import es from "../messages/es.json";
import { defaultLocale, locales } from "./i18n";
import { GITHUB_URL, LINKEDIN_URL } from "./lib/portfolio-data";
import { defineSiteConfig } from "./lib/seo/schema.ts";
import { siteInfo } from "./lib/seo/site-info.ts";

if (siteInfo.locales.join() !== locales.join() || siteInfo.defaultLocale !== defaultLocale) {
  throw new Error("src/lib/seo/site-info.ts locales differ from src/i18n: keep them in sync");
}

/** Job title already on the site: the part after `|` in `meta_title`. */
const jobTitleOf = (metaTitle: string) => metaTitle.split("|").at(-1)?.trim() ?? "";

export const site = defineSiteConfig({
  siteUrl: siteInfo.siteUrl,
  name: siteInfo.name,
  description: { es: es.meta_description, en: en.meta_description },
  locales: [...locales],
  defaultLocale,
  publisher: {
    type: "Person",
    name: siteInfo.name,
    url: siteInfo.siteUrl,
    sameAs: [GITHUB_URL, LINKEDIN_URL],
    jobTitle: { es: jobTitleOf(es.meta_title), en: jobTitleOf(en.meta_title) },
  },
  defaultOgImage: {
    path: { es: "/og/es.png", en: "/og/en.png" },
    ...siteInfo.defaultOgImage,
    alt: { es: es.meta_og_description, en: en.meta_og_description },
  },
  // Cross-links to product sites (e.g. reins.endersonvizc.dev) are added only once the host
  // resolves with HTTP 200 (S6).
  productSites: [],
});
