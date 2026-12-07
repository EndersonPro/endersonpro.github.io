# BEFORE baseline: endersonvizc.dev (Vite + React SPA, main)

Method: Lighthouse 13.6.0, headless Chrome 158, 3 runs per target and preset; the reported JSON is the run with the median performance score. Production: https://endersonvizc.dev/ (public, read-only). Local: `pnpm build` of the baseline worktree, served with `vite preview --port 4173`.

## Lighthouse (median run)

| Target | Preset | Perf | A11y | Best-practices | SEO | LCP (ms) | TBT (ms) | CLS | FCP (ms) | Total transfer (bytes) | JS transfer (bytes) | Third-party requests |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| prod | mobile | 94 | 92 | 100 | 100 | 2898 | 48 | 0.000 | 1914 | 478491 | 176720 | 4 |
| prod | desktop | 98 | 92 | 100 | 100 | 1153 | 0 | 0.020 | 696 | 635948 | 176718 | 4 |
| local | mobile | 92 | 92 | 100 | 100 | 3320 | 29 | 0.000 | 1591 | 491952 | 175893 | 4 |
| local | desktop | 98 | 92 | 100 | 100 | 1108 | 0 | 0.020 | 628 | 649588 | 175893 | 4 |

Third-party hosts on both: fonts.googleapis.com, fonts.gstatic.com.

## dist/ asset sizes (local build)

| Asset | Raw (bytes) | gzip (bytes) |
|---|---|---|
| assets/index-CvKlqUcc.js | 526808 | 175171 |
| assets/index-CjJ4me1H.css | 30723 | 6928 |
| Total JS | 526808 | 175171 |
| Total CSS | 30723 | 6928 |

Webp/png images in dist/assets are listed in `dist-assets.tsv`.

## Production URL matrix

See `urls.tsv`. Observed: `/`, `/privacy/*`, `/support/*`, `/terms/*`, `/child-safety/pooprivals.html`, `/apps/cf/*`, `/app-ads.txt`, `/robots.txt`, `/sitemap.xml`, `/favicon.ico` and the OFL txt all return 200. `/reins`, `/about`, `/projects`, `/en/` and `/nope` return 404 (text/html).

## Screenshots

Local preview, `reducedMotion: reduce`, 1.5 s wait after load, `localStorage.PARAGLIDE_LOCALE` set to `es` or `en` (key confirmed in the bundle). 12 full-page PNGs at 360/768/1280 × light/dark × es/en, plus `iphone14-es.png` and `iphone14-en.png` (viewport only). No page or console errors were recorded in any capture.

## Notes and deviations

- Lighthouse was launched with `--chrome-flags="--headless=new --no-sandbox"`. `--no-sandbox` was added on top of the requested flags.
- `pnpm install` reported ignored build scripts for @biomejs/biome, @swc/core and esbuild. The build and preview still ran.
- The median is chosen by performance score only.
