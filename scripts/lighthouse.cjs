// @ts-check
// Adapted from product-sites packages/config/src/lighthouse.cjs @ be352828: same budgets;
// store-linked legacy pages (byte-identical copies) are not audited; no analytics to block.
/**
 * Lighthouse CI config factory. CommonJS on purpose: LHCI loads its rc file with require().
 * lighthouserc.<preset>.cjs at the repo root are two lines each.
 *
 * Notes
 * - `staticDistDir` makes LHCI serve ./dist itself. That server IGNORES `_headers`, serves
 *   no compression and no cache headers, so these are LAB metrics of the HTML/CSS/JS/fonts,
 *   not a check of GitHub Pages behaviour (redirects and 404 are covered by the Playwright
 *   suite). Transfer sizes are therefore uncompressed, which makes the size budgets
 *   conservative.
 * - Reports go to `.lighthouseci/<preset>/` (HTML + JSON + manifest.json) with the
 *   `filesystem` target. Never `temporary-public-storage`: pre-release pages must not be public.
 * - Chrome comes from the system: CHROME_PATH, else the first common install path found.
 * - Pages: every built page except 404, noindex pages (they cannot score 100 on SEO) and the
 *   legacy pages under /privacy/, /support/, /terms/, /child-safety/ and /apps/.
 */
const LEGACY = /^(privacy|support|terms|child-safety|apps)\//;
const { existsSync, readdirSync, readFileSync, statSync } = require("node:fs");
const { join, relative, resolve, sep } = require("node:path");

const CHROME_CANDIDATES = [
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

/** @param {string} dist @returns {string[]} URL paths of indexable pages, e.g. ["/", "/es/"] */
function indexablePages(dist) {
  /** @type {string[]} */
  const pages = [];
  /** @param {string} dir */
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.endsWith(".html")) continue;
      const file = relative(dist, full).split(sep).join("/");
      if (file === "404.html" || LEGACY.test(file)) continue;
      if (/<meta[^>]+name="robots"[^>]+noindex/i.test(readFileSync(full, "utf8"))) continue;
      pages.push(file === "index.html" ? "/" : `/${file.replace(/index\.html$/, "")}`);
    }
  };
  walk(dist);
  return pages.sort();
}

/**
 * @param {object} options
 * @param {"mobile" | "desktop"} options.preset
 * @param {string} [options.distDir] Default ./dist (run from the app directory).
 * @param {string[]} [options.pages] URL paths to audit; default: all indexable built pages.
 * @param {number} [options.runs] Default 5 (median of 5 is twice as stable as 1 run).
 * @param {string} [options.outputDir] Default .lighthouseci/<preset>
 */
function lighthouseConfig(options) {
  const dist = resolve(options.distDir ?? "dist");
  if (!existsSync(dist)) throw new Error(`dist not found at ${dist}: build the app first`);
  const pages = options.pages ?? indexablePages(dist);
  if (pages.length === 0) throw new Error(`no indexable pages found in ${dist}`);
  const chromePath =
    process.env.CHROME_PATH || CHROME_CANDIDATES.find((candidate) => existsSync(candidate));
  const desktop = options.preset === "desktop";

  const url = (/** @type {string} */ path) =>
    `http://localhost${path.endsWith("/") ? `${path}index.html` : path}`;

  return {
    ci: {
      collect: {
        staticDistDir: dist,
        url: pages.map(url),
        numberOfRuns: options.runs ?? 5,
        ...(chromePath ? { chromePath } : {}),
        settings: {
          // mobile = Lighthouse default emulation (simulated Slow 4G, 4x CPU); desktop = its preset.
          ...(desktop ? { preset: "desktop" } : {}),
          onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
          // The sandbox only has to go in CI containers/runners; keep it on locally.
          chromeFlags: process.env.CI ? "--no-sandbox --headless=new" : "--headless=new",
        },
      },
      assert: {
        assertions: {
          "categories:accessibility": ["error", { minScore: 1, aggregationMethod: "pessimistic" }],
          "categories:best-practices": ["error", { minScore: 1, aggregationMethod: "pessimistic" }],
          "categories:seo": ["error", { minScore: 1, aggregationMethod: "pessimistic" }],
          "categories:performance": ["error", { minScore: 0.95, aggregationMethod: "median-run" }],
          "largest-contentful-paint": [
            "error",
            { maxNumericValue: 2500, aggregationMethod: "median" },
          ],
          "total-blocking-time": ["error", { maxNumericValue: 200, aggregationMethod: "median" }],
          "cumulative-layout-shift": [
            "error",
            { maxNumericValue: 0.1, aggregationMethod: "median" },
          ],
          // Landing budgets (see docs): warnings until the first month of data tunes them.
          "resource-summary:script:size": ["warn", { maxNumericValue: 30 * 1024 }],
          "resource-summary:stylesheet:size": ["warn", { maxNumericValue: 20 * 1024 }],
          // Fonts: research budget is 60 KB (Barlow Condensed 700 + Barlow 400, latin woff2).
          "resource-summary:font:size": ["warn", { maxNumericValue: 60 * 1024 }],
        },
      },
      upload: {
        target: "filesystem",
        outputDir: options.outputDir ?? `.lighthouseci/${options.preset}`,
        reportFilenamePattern: "%%PATHNAME%%-%%DATETIME%%.report.%%EXTENSION%%",
      },
    },
  };
}

module.exports = { lighthouseConfig, indexablePages };
