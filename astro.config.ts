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

/**
 * Hand-written legal/support pages in `public/` (store listings link to them). They are
 * not Astro pages, so they are added to the sitemap explicitly, at their exact URLs.
 */
const LEGACY_PAGES = [
  "/privacy/infinity.html",
  "/privacy/pear-music.html",
  "/privacy/cuenta-facil.html",
  "/privacy/pooprivals.html",
  "/privacy/reins.html",
  "/support/infinity.html",
  "/support/pear-music.html",
  "/support/cuenta-facil.html",
  "/support/pooprivals.html",
  "/terms/cuenta-facil.html",
  "/terms/pooprivals.html",
  "/child-safety/pooprivals.html",
  "/apps/cf/privacy-policy.html",
  "/apps/cf/delete-account.html",
];

/**
 * Pages that must never be indexed nor listed in the sitemap (unprefixed and per locale):
 * 404, the OG render page and the retired Reins guide, now a redirect to reins.endersonvizc.dev.
 */
const EXCLUDED_PATHS = ["/404/", "/og/", "/en/404/", "/en/og/", "/reins/", "/en/reins/"];

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  // Prism, not Shiki: Shiki emits inline styles that the hash-based CSP cannot cover.
  markdown: { syntaxHighlight: "prism" },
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
      // Display face of «La línea»: transit-signage grotesque for station names, years and signs.
      provider: fontProviders.fontsource(),
      name: "Barlow Condensed",
      cssVariable: "--font-barlow-condensed",
      weights: ["700"],
      styles: ["normal"],
      subsets: ["latin"],
      display: "swap",
      fallbacks: ["Arial Narrow", "sans-serif"],
    },
    {
      // Matching text face (Barlow was drawn from the same signage tradition).
      provider: fontProviders.fontsource(),
      name: "Barlow",
      cssVariable: "--font-barlow",
      weights: ["400"],
      styles: ["normal"],
      subsets: ["latin"],
      display: "swap",
      fallbacks: ["ui-sans-serif", "system-ui", "sans-serif"],
    },
  ],
  integrations: [
    sitemap({
      i18n: { defaultLocale: "es", locales: { es: "es", en: "en" } },
      customPages: LEGACY_PAGES.map((path) => `${SITE_URL}${path}`),
      filter: (page) => !EXCLUDED_PATHS.includes(new URL(page).pathname),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
