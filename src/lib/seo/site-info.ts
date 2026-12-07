// Not adapted from product-sites. Plain, dependency-free facts that both the Astro build
// (src/site.config.ts) and the seo-check CLI need. The CLI runs under plain Node type
// stripping and cannot load src/site.config.ts (it imports images and extensionless
// modules), so the build-independent values live here; site.config.ts asserts that
// `locales` and `defaultLocale` match src/i18n at build time.
export const siteInfo = {
  siteUrl: "https://endersonvizc.dev",
  name: "Enderson Vizcaino",
  locales: ["es", "en"],
  defaultLocale: "es",
  defaultOgImage: { width: 1200, height: 630 },
} as const;
