import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField, fontProviders } from "astro/config";

/**
 * Static, SEO-first config adapted from product-sites `defineProductSite()`
 * (packages/config/src/define-product-site.ts): static output, trailing slash
 * always, native i18n, sitemap with hreflang, Tailwind v4 and a hash-based CSP.
 *
 * Differences for this site:
 * - Spanish is the default locale and is served unprefixed at `/`; English lives under `/en/`
 *   (the root URL has always been Spanish, see odd/tasks/astro-seo-migration.md).
 * - No analytics origin: the site makes no third-party requests.
 * - Hosted on GitHub Pages, which cannot set response headers, so the CSP is meta-only.
 */
export const SITE_URL = "https://endersonvizc.dev";

/** Pages that must never be indexed nor listed in the sitemap (unprefixed and per locale). */
const EXCLUDED_PATHS = ["/404/", "/og/", "/en/404/", "/en/og/"];

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: { prefixDefaultLocale: false, redirectToDefaultLocale: false },
  },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
  env: {
    schema: {
      SITE_ENV: envField.string({ context: "server", access: "public", optional: true }),
    },
  },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Geist",
      cssVariable: "--font-geist",
      weights: ["300 900"],
      styles: ["normal"],
      subsets: ["latin"],
      display: "swap",
      fallbacks: ["ui-sans-serif", "system-ui", "sans-serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Geist Mono",
      cssVariable: "--font-geist-mono",
      weights: ["400 500"],
      styles: ["normal"],
      subsets: ["latin"],
      display: "swap",
      fallbacks: ["ui-monospace", "monospace"],
    },
  ],
  integrations: [
    sitemap({
      i18n: { defaultLocale: "es", locales: { es: "es", en: "en" } },
      filter: (page) => !EXCLUDED_PATHS.includes(new URL(page).pathname),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
