# Feature: astro-seo-migration

Objective: migrate endersonvizc.dev (Vite + React 19 SPA on GitHub Pages) to static, SEO-first Astro using the product-sites techniques, preserving the current design/identity and every public URL.
Branch: `feat/astro-seo-migration` · Delivery: `ask-on-risk` (forecast > 400 lines → feature-branch chain proposed, see Delivery) · Runner: `node --test` (Node 26 type stripping) + Playwright · Status: **Phase 2 implemented and verified on the branch (not pushed). Pending: owner review of flagged decisions (L9) and the publish decision (push/PR/deploy).**

## Diagnosis (verified 2026-12-06 against production and `main` @ 692b643)

| # | Finding | Evidence |
|---|---|---|
| D1 | SPA shell: `<div id="root"></div>`, all content rendered client-side; crawlers without JS see no text. | `index.html:45` |
| D2 | `/reins`, `/about`, `/projects` answer **HTTP 404** (GitHub Pages serves `404.html` with status 404; the `?redirect=` hop is JS only). Google cannot index them, yet `/reins` is in the sitemap. | `curl` 2026-12-06: `/reins 404`, `/about 404`, `/projects 404`; `public/404.html`, `index.html:7-11` |
| D3 | `og:url` = `https://endersonpro.github.io` while the canonical host is `endersonvizc.dev` (CNAME; github.io 301s to it). | `index.html:33`, `public/CNAME` |
| D4 | No `<link rel=canonical>`, no hreflang/x-default, no `og:image`, `twitter:card=summary`, no JSON-LD. | `index.html` |
| D5 | i18n is not URL-addressable: Paraglide strategy `localStorage` + `baseLocale: es`; EN and ES share one URL, metadata is swapped at runtime (`App.tsx:30-38`). EN is invisible to search engines. | `vite.config.ts:12`, `project.inlang/settings.json` |
| D6 | Google Fonts via CDN (Geist, Geist Mono): third-party request, render-blocking CSS. | `index.html:13-15` |
| D7 | `framer-motion` (~40 kB gz) used only for the route fade in `App.tsx`; React + React Router + react-icons (3 icons) all ship to the client. | `App.tsx:1`, `grep react-icons` |
| D8 | Hand-written sitemap mixes `.html` and extensionless URLs, omits `/privacy/reins.html`, lists a 404 (`/reins`), has no hreflang alternates. | `public/sitemap.xml` |
| D9 | `DESIGN.md` documents an "xAI" palette (`#0a0a0a`, sunset `#ff7a17`, Universal Sans) that does not match the real tokens (`--ground #f2f1ec`, `--accent #ff4a1c`, Geist). | `DESIGN.md:1-60` vs `src/index.css:31-50` |
| D10 | ~8 MB of unreferenced images (`src/assets/img/bg.jpg`, `bg1.jpg`, `bg2.jpg`). | `grep` finds no reference |
| D11 | No security headers beyond GitHub's HSTS; no CSP; `cache-control: max-age=600` on everything (GitHub Pages fixed). | `curl -I` |
| D12 | CI only builds and deploys (`peaceiris/actions-gh-pages`, Node 20, `pnpm@latest-10`); no lint/test/SEO/a11y/perf gates. README is the Vite template. | `.github/workflows/static.yml`, `README.md` |
| D13 | Two linters configured (ESLint + Biome devDep). Tests render React components through a Vite SSR server; they will not survive the port as-is. | `package.json`, `tests/portfolio-release.test.mjs` |
| D14 | `reins.endersonvizc.dev` does not resolve yet (curl → 000). | `curl` 2026-12-06 |
| D15 | Positive: the pixel hero is dependency-free Canvas 2D with reduced-motion, IntersectionObserver and visibility pausing — portable to vanilla TS. | `src/components/pixel-hero/pixel-hero.tsx` |

## URL inventory (production 2026-12-06)

Legacy static files (must stay byte-identical, same URL, HTTP 200): `/privacy/{infinity,pear-music,cuenta-facil,pooprivals,reins}.html`, `/support/{infinity,pear-music,cuenta-facil,pooprivals}.html`, `/terms/{cuenta-facil,pooprivals}.html`, `/child-safety/pooprivals.html`, `/apps/cf/{privacy-policy,delete-account}.html`, `/app-ads.txt`, `/robots.txt`, `/sitemap.xml`, `/favicon.ico`, `/fonts/cuenta-facil/*` (used by the Cuenta Fácil pages).
Extensionless variants (`/privacy/infinity`, `/apps/cf/delete-account`, …) currently answer 200 via GitHub Pages extension resolution and must keep doing so.
App routes: `/` 200 today; `/reins`, `/about`, `/projects` 404 today → become real pages.

## Specs

- S1 — Static Astro build, zero JS by default; every indexable page ships full HTML content. Islands only with written justification (pixel hero canvas; tiny vanilla scripts for nav menu, theme toggle, code-block copy). No React runtime unless a page proves it needs it.
- S2 — Visual identity preserved: current tokens, Geist typography, layout, light/dark theme with persisted choice, the "pixel-art app factory" hero (T7 of `odd/tasks/pixel-hero.md`) with pause control and `prefers-reduced-motion` still frame. Before/after screenshots at 360/768/1280 in EN/ES must match intent.
- S3 — URL compatibility (user, verbatim): "deben seguir respondiendo 200 en la MISMA URL exacta (o redirección permanente justificada). Incluye un test que lo compruebe." Covers every URL in the inventory above, including extensionless variants.
- S4 — i18n with URL-addressable locales, hreflang per page + `x-default`, per-locale unique title/description, `<html lang>` correct, language switcher links to the counterpart page. Strategy: **ES unprefixed at `/`, EN under `/en/`** (assumption to confirm at approval; rationale in Decisions).
- S5 — SEO head on every indexable page: canonical (absolute, `https://endersonvizc.dev`, trailing slash), OG + Twitter (`summary_large_image`) with a 1200×630 `og:image`, one `h1`, JSON-LD `Person` + `WebSite` (+ `ProfilePage` on About if the checker allowlist is extended). Generated sitemap (indexable pages + legacy legal pages, hreflang alternates, no `lastmod`) and robots; non-production builds `noindex` + `Disallow: /`. 404 page is `noindex` and returns a real 404.
- S6 — Cross-linking to product sites (e.g. `reins.endersonvizc.dev`) in visible links and JSON-LD only once the host resolves with 200; never link private repositories (Reins repo is private).
- S7 — Performance: self-hosted fonts (Astro Fonts API, latin subset, `swap`, ≤ 2 families), images via `astro:assets` with width/height (LCP not lazy), framer-motion replaced by CSS (cross-document View Transitions + keyframes) gated by `prefers-reduced-motion: no-preference`. Budgets: Lighthouse perf ≥ 0.95 (median), a11y/BP/SEO = 1, LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.1, mobile and desktop.
- S8 — Security: Astro hash-based CSP `<meta>` (no `unsafe-inline`/`unsafe-eval`), no third-party requests, no secrets. Header-level policy depends on hosting (see Decisions/H).
- S9 — Quality gates: Biome lint, `astro check` typecheck, unit tests, html-validate, `seo-check` on `dist/`, Playwright + axe (WCAG 2.2 AA tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`) at 360/1280 in light and dark, Lighthouse CI mobile + desktop, CI running them on PRs. Measured BEFORE (current production + current build) and AFTER.
- S10 — Agent tooling: `AGENTS.md` (+ `CLAUDE.md` with `@AGENTS.md`) adapted from product-sites; `.agents/skills/` with vendored skills copied unmodified + `VENDORED.md`, project-owned skills adapted to this repo.
- S11 — Content fidelity: all existing copy (both locales), product data, store links, legal pages migrated faithfully; no invented products, metrics, testimonials or legal text. Existing release assertions (Clari/Reins links, screenshot counts, product order, Reins icon) keep passing against the built HTML.
- S12 — Hard limits (user, verbatim summary): no push, PR, merge, deploy, DNS/GitHub Pages/Cloudflare or secret changes without explicit approval; do not modify `/home/h4ck3rm4n/Proyectos/product-sites`; technical artifacts in English; commits conventional, no AI attribution or Co-Authored-By.
- S13 — Phase 2 close: production build reviewed in a browser, EN and ES, mobile and desktop; iPhone 14 screenshots of the home sent to the user.

## Decisions (proposed)

- **Locale prefix (S4).** ES at `/`, EN at `/en/`. Why: `baseLocale` is `es`, `/` has been indexed with Spanish title/description, and the audience/legal context is Colombian; keeping ES at root avoids changing the language of the one URL with history. Tradeoff: differs from product-sites (EN root). Alternative (EN root, ES `/es/`) only if the user wants an English-first positioning. No automatic locale redirect (bad for crawlers); the switcher links to the counterpart page. Old `localStorage` locale preference is not honored by URL (EN visitors land on ES `/` once; the switcher fixes it).
- **Trailing slash.** `trailingSlash: "always"`, `build.format: "directory"` for Astro pages. GitHub Pages 301s `/reins` → `/reins/` when `reins/index.html` exists (justified permanent redirect; today `/reins` is a 404). Legacy `.html` files are untouched and keep their exact URLs.
- **Legacy pages.** Copied verbatim to `public/` (they are self-contained HTML with inline scripts/styles). Not rewritten in Astro in this feature (content fidelity, App Store/Play links). They are outside the Astro meta CSP; any header CSP must keep their inline scripts working.
- **Reuse of `packages/seo` / `packages/config`: copy and adapt, not a dependency.** Why: private Bun/Turbo monorepo with `workspace:*` + `catalog:` versions, not published; `seo-check` uses a Bun shebang and `.ts` imports; the schema requires a product-oriented `app` field; JSON-LD allowlist lacks `ProfilePage`. Plan: vendor into `src/lib/seo/` and `scripts/seo-check/` with a provenance header (source path + product-sites commit SHA), relax `app` to optional, add `ProfilePage`, add `*.github.io` to forbidden URLs, run under Node 26 type stripping. `defineProductSite()` inlined as this repo's `astro.config.ts` (same settings). Tradeoff: drift from upstream; mitigated by the provenance header and a note in AGENTS.md.
- **i18n source.** Keep `messages/{es,en}.json` as the single source (418 keys, preserves content fidelity and diffs); drop Paraglide; add a typed `createT`-style helper (key type from the JSON, `{param}` interpolation, fallback to default locale) + a parity unit test (same keys, same params in both locales).
- **Styling.** Tailwind v4 via `@tailwindcss/vite` with `@theme inline` mapping the existing CSS variables (ground/ink/accent…); the existing 2.4k-line component CSS is ported as-is (split per component, scoped where safe) rather than rewritten into utilities — a rewrite risks design drift (S2) for no SEO gain. New code uses tokens/utilities. CSS budget (20 kB warning) measured; overruns documented, not silently cut.
- **Motion.** framer-motion route fade → `@view-transition { navigation: auto }` + CSS fade inside `@media (prefers-reduced-motion: no-preference)`. Pixel hero → Astro component + vanilla TS controller (same scene modules, React hooks replaced by observers); LCP must be the `h1`, not the canvas; canvas reserves its box (no CLS).
- **Fonts.** Astro Fonts API with `fontsource()`: Geist (variable weights in use) + Geist Mono 400/500, latin, `swap`, metric fallbacks.
- **OG image.** No 1200×630 asset exists. Generate one from existing identity (name, statement, a still frame of the pixel hero) via a Playwright script screenshotting a `noindex` `/og/` page, committed as a static asset per locale. Not invented content: reuses existing copy.
- **H — Hosting (no change without explicit approval).**

  | | GitHub Pages (stay) | Cloudflare Workers Static Assets |
  |---|---|---|
  | DNS / risk | No change | DNS + new deploy pipeline + token secret |
  | Headers | Cannot set headers: no `frame-ancestors`, no immutable caching (fixed `max-age=600`) | `_headers`: CSP header, COOP, Permissions-Policy, immutable `/_astro/*` |
  | 404 / slash | Real 404 page; directory 301 to slash | `not_found_handling: 404-page`; `html_handling` |
  | Legacy `.html` | Exact URLs + extensionless resolution work today | `force-trailing-slash` would **redirect** `/privacy/x.html` → `/privacy/x/` (breaks S3); needs `html_handling: "none"` + explicit extensionless redirects, or per-path rules — must be proven by the S3 test |
  | Consistency | Different from product-sites | Same stack as product-sites, `wrangler dev` for e2e |

  Recommendation: ship the migration on **GitHub Pages** (S3 guaranteed, zero DNS risk, meta CSP covers script/style), and evaluate Cloudflare as a separate follow-up feature that needs its own approval. Lighthouse BP/SEO are achievable on Pages.
- **Toolchain.** Keep pnpm + Node (repo already uses them; Bun not required). Biome only (remove ESLint). Upgrade CI to Node 22+ with pinned pnpm.
- **Subagents.** Per user (L2): Sonnet or Haiku depending on need — Sonnet for writers/verifier (porting pages, hero, SEO lib), Haiku for mechanical work (URL inventory checks, running Lighthouse/before-after measurements, screenshot collection).

## Tasks

Forecast was ~5–6k authored lines; actual 152 files, +12.8k/−8.4k excluding lockfile and vendored skills (most of it moved CSS/markup, Biome reformatting and the ported seo-check). Routes and evidence below.

- T0 — S9: BEFORE baseline → `odd/evidence/before/` (Lighthouse prod+local mobile/desktop, 14 screenshots, curl matrix). Route: delegated (Haiku, mechanical). Status: done. Evidence: prod mobile perf 94 / a11y 92 / BP 100 / SEO 100, LCP 2898 ms; 4 third-party font requests; JS 175 kB gz.
- T1 — S1, S12: Astro skeleton. Route: inline. Status: done (7009e50).
- T2 — S3: URL-compatibility test (RED: /sitemap.xml and real 404 failed; GREEN 68/68) + `scripts/serve-dist.ts` (GitHub Pages semantics) + legacy manifest `tests/fixtures/legacy-files.json` (37 files, sha256). Route: inline. Risk: item 3. Status: done (9420d35).
- T3 — S4, S11: i18n helper, layout, nav/footer, parity tests. Route: inline. Status: done (7009e50, e7f6369).
- T4 — S5, S6, S8: SEO lib + seo-check (adapted from product-sites @ be352828). Route: delegated writer (Sonnet; Writer trigger (a), parallel with T5/T6). Status: done (d557b4b, d54a795 loopback rule narrowed test-first).
- T5 — S1, S2, S7: pixel hero island. Route: delegated writer (Sonnet; trigger (a)). Status: done (17cf274, a4e3e81 caption fix).
- T6 — S2, S11: pages. Home/Projects/About inline (4f018ab); Reins guide delegated writer (Sonnet; trigger (a)) (1524f1c). Release assertions ported to dist (7ea12fa). Status: done.
- T7 — S5: OG cards (4b544d5), JSON-LD wiring, 404, sitemap/robots. Route: inline. Status: done.
- T8 — S7: fonts self-hosted, framer-motion → view transitions, unused images removed (7009e50). Status: done.
- T9 — S9: Playwright + axe suite (be48264, 84 tests green), html-validate, LHCI configs (e68a588). a11y fixes for pre-existing violations (1726750, 72b5483). Route: inline. Status: done; LHCI AFTER (Haiku): mobile and desktop exit 0, every page 100/100/100/100 — `odd/evidence/after/lhci-summary.md`.
- T10 — S9, S12: CI workflow (aaf19cc). Route: inline. Risk: item 5. Status: done, not pushed.
- T11 — S10: AGENTS.md, CLAUDE.md, skills, README, DESIGN.md (6e018b0). Route: delegated writer (Sonnet; trigger (a), parallel with parent's T9/T12 work). Status: done.
- T12 — S9, S13: AFTER screenshots `odd/evidence/after/` (iPhone 14 ES/EN light/dark, desktop, inner pages) reviewed; independent verifier (Sonnet) for Risk items 3 and 5: no blockers; one risk fixed (Node engine floor, d6acdd1). Status: done.

## Delivery

Branch `feat/astro-seo-migration`; one Conventional Commit per work unit (~400 lines; T2 and T10 isolated because they carry Risk items 3/5). Because `main` auto-deploys, nothing merges to `main` until the whole migration is green. Proposed PR strategy (on publish, only with approval): **feature-branch-chain** — slice PRs into `feat/astro-seo-migration`, then one final PR to `main`; alternative single PR with reviewable commits.

## Risks

- R1 URL breakage for store-linked legal pages → T2 test + live curl smoke after deploy; legal files copied byte-identical.
- R2 Locale change: EN visitors relying on `localStorage` now land on ES `/` → visible switcher; hreflang lets Google serve `/en/` to English searchers.
- R3 Design drift during CSS port → screenshot comparison before/after (T0/T12).
- R4 Hash CSP vs inline theme bootstrap script and hero script → verify Astro hashes `is:inline` scripts; fallback external module.
- R5 GitHub Pages cannot set headers (frame-ancestors, immutable cache) → documented limitation; Cloudflare follow-up.
- R6 Vendored SEO code drifts from product-sites → provenance header.
- R7 Lighthouse perf ≥ 0.95 on mobile with the animated canvas → start loop after idle/visibility, keep LCP on text.
- R8 `reins.endersonvizc.dev` not live → cross-link gated (S6).

## Log

- L1 (2026-12-06, user, verbatim): "Objetivo: preparar (y, solo tras mi aprobación, ejecutar) la migración de este sitio personal (`endersonvizc.dev`, repo `EndersonPro/EndersonPro.github.io`, hoy Vite + React 19 + React Router + Paraglide + framer-motion, publicado en GitHub Pages) a **Astro estático, SEO-first**, aplicando las mismas técnicas, reglas y skills que usamos en el monorepo `/home/h4ck3rm4n/Proyectos/product-sites` (sitios de producto como `reins.endersonvizc.dev`)." Followed by Phase 1 (plan only: explore repo, read product-sites docs/packages/skills read-only, deliver this feature doc covering diagnosis, URL inventory + compatibility test, target architecture, packages reuse decision, hosting comparison, skills + AGENTS.md, quality gates with budgets perf ≥ 0.95, a11y/BP/SEO = 1, LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.1 and before/after, risks, ~400-line commits and PR strategy; then summarize, ask for approval and stop), Phase 2 (after approval: implement on `feat/astro-seo-migration`, conventional commits without AI attribution or Co-Authored-By, browser review of the production build EN/ES mobile/desktop, iPhone 14 home screenshots) and hard rules (no push/PR/merge/deploy/DNS/GitHub Pages/Cloudflare/secrets without explicit approval; no invented data; no private repo links (Reins is private); do not modify product-sites; technical artifacts in English, conversation in Spanish).
- L2 (2026-12-06, user, verbatim): "Sub agentes con sonnet o haiku depende de la necesidad"
- L3: Exploration: repo read directly; product-sites mapped by one read-only explorer + one parent spot check (`packages/config/src/define-product-site.ts:30-70`, `apps/reins/public/_headers`). product-sites is Bun + Turbo (not pnpm), Astro 7.4.14, Tailwind 4.3.5, Playwright 1.65.2, @lhci/cli 0.16.1, html-validate 11.25.0, Biome 2.6.10; Cloudflare Workers Static Assets with `force-trailing-slash` and `404-page`.
- L4: Next step: user approval of this plan (and of the locale decision ES `/` + EN `/en/` and staying on GitHub Pages).
- L5 (2026-12-06, user via parent thread, verbatim): "Sí. Empieza". Aprobación anticipada: cuando termines el feature doc, NO te detengas a pedir aprobación; muéstrame un resumen corto del plan y pasa directo a la Fase 2 (implementación en la rama `feat/astro-seo-migration`, commits por unidad). Si en el plan aparece una decisión genuinamente mía (p. ej. cambio de hosting/DNS o una URL que no se pueda conservar), elige la opción que no requiere tocar nada externo (seguir en GitHub Pages, conservar URLs) y anótala para que yo la revise. Siguen vigentes: sin push, PR, merge, deploy ni cambios de DNS/hosting/secretos."
- L6: Phase 2 started. Decisions taken per L5, flagged for owner review: (a) hosting stays on GitHub Pages (no DNS/hosting change); (b) every inventory URL kept (no URL dropped); (c) locale strategy ES `/` + EN `/en/`.
- L7: Subagents per L2: Haiku for T0 and the LHCI run; Sonnet for T4, T5, T6-Reins, T11 and the verifier.
- L8: Findings during Phase 2: (a) GitHub Pages serves `/reins` etc. as 404 today; now real pages with 301 to the slash form. (b) The old release test already failed on main (expected 2 Infinity screenshots, data has 4); ported test follows the published data. (c) axe found pre-existing WCAG AA issues (tertiary text and small orange text contrast, 14×22 px language targets, logo name mismatch, non-focusable scrollable code blocks, long URLs overflowing at 360 px); fixed with minimal token additions (`--ink-3` values, `--accent-text`, `--accent-large`), brand orange unchanged elsewhere. (d) `apps/cf/delete-account.html` contains `endersonpro.github.io`; left byte-identical (seo-check warning only). (e) Legacy pages fail html-validate; excluded via `.htmlvalidateignore` because they must stay byte-identical. (f) New UI strings added only for the 404 page (`not_found_*`).
- L9: Decisions flagged for owner review (per L5): hosting stays GitHub Pages with the same gh-pages deploy mechanism; `/sitemap.xml` kept as a sitemap index (robots now points to `/sitemap-index.xml`); ES `/` + EN `/en/`; `/reins`, `/about`, `/projects` 301 to trailing-slash URLs; cross-link to `reins.endersonvizc.dev` deferred until it resolves (S6); CI now blocks deploys on failing gates.
- L10: BEFORE → AFTER (home, Lighthouse mobile): perf 94 → 100, a11y 92 → 100, BP 100 → 100, SEO 100 → 100; LCP 2898 ms (prod) / 3320 ms (local) → 752–903 ms (all pages); JS 175 kB gz → 14.6 kB (home only, 0 elsewhere); third-party requests 4 → 0. Desktop all pages 100 ×4, LCP ≤ 243 ms. Caveat: AFTER is lab data on a local static server (uncompressed); production must be re-measured after deploy.
- L11: Verifier (Sonnet) verdicts: S3, S4, S5, S6, S8, S12 PASS; S9 PASS (Playwright and LHCI then run locally green); residual RISK: GitHub Pages directory 301 for `/reins` inferred from another Pages site, not observed live until deploy; Node engine floor raised to 22.23.4. Post-deploy smoke: rerun the curl matrix in `odd/evidence/before/urls.tsv` against production.

