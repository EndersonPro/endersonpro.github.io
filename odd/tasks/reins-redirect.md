# Feature: reins-redirect

Objective: replace the in-site Reins guide with static redirects to the new product site and remove the unused guide code.
Branch: `feat/reins-redirect` (from origin/main 47011e4) · Delivery: no push, no PR, no deploy · Runner: `pnpm test`, `pnpm test:dist`, `pnpm test:e2e`, `pnpm lhci`.

## Specs

- S1 — Owner: "redirigir `endersonvizc.dev/reins/` y `/en/reins/` al nuevo subdominio" → "Haz 1 y 2".
- S2 — `/reins/` (ES) redirects to https://reins.endersonvizc.dev/es/guide/ and `/en/reins/` to https://reins.endersonvizc.dev/guide/, as static pages: meta refresh, canonical to the target, noindex, a visible link, and a script that keeps `location.search` and `location.hash` (the new guide keeps the section ids and `?network=wifi`). Not in the sitemap, no hreflang.
- S3 — Delete the unused guide code (components, styles, strings, guide-only tests) and replace its tests with redirect assertions.
- S4 — Every internal link to the old guide (nav, portfolio entry, home and projects cards) points to the new external URL in the right locale. The Reins portfolio card stays.
- S5 — `public/privacy/reins.html` and `public/privacy/assets/reins.png` stay untouched (the App Store references them).

## Tasks

- [x] T1 (S2, S3) RED then GREEN: `tests/dist/reins-redirect.test.ts`, `ReinsRedirect.astro`, sitemap exclusion, e2e redirect specs. Route: inline.
- [x] T2 (S3) Remove `src/components/{reins,toc,code-block}`, `src/styles/pages/reins.css`, guide-only `reins_*`/`toc_*`/`code_block_*` messages, `tests/dist/reins-guide.test.ts` (404 test moved to `tests/dist/not-found.test.ts`), `tests/unit/reins`. Route: inline.
- [x] T3 (S4) Nav and Reins product card link to reins.endersonvizc.dev (landing, guide, Android beta anchor). Route: inline.

## Log

- L1 — User request (verbatim): "redirigir `endersonvizc.dev/reins/` y `/en/reins/` al nuevo subdominio" → "Haz 1 y 2".
- L2 — Decision: a custom page instead of Astro's `redirects` config, which emits no lang, h1, visible copy or script, so `?network=` and `#anchor` would be lost.
- L3 — Finding: Astro's CSP does not hash `is:inline` scripts (the pixel-hero theme bootstrap is not in `script-src` either; the test caught it for the redirect script, `define:vars` included). The redirect uses a plain bundled `<script>`, which Astro hashes. The meta refresh covers visitors without JS.
- L4 — Decision: the Reins screenshots under `src/assets/img/reins/` stay: the portfolio card (home and projects) still renders them.
- L5 — Evidence: see the final report of the writer (lint, check, test, build:production, seo:check, validate, test:dist 131/131, test:e2e 81/81).
