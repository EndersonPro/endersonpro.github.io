# endersonvizc.dev

Personal site of Enderson Vizcaino: a static, SEO-first [Astro](https://astro.build) site with a portfolio (home, projects, about), in Spanish (default, at `/`) and English (under `/en/`). Production URL: <https://endersonvizc.dev>.

Stack: Astro 7 (static output, zero JS by default), Tailwind CSS 4 theme tokens plus hand-written CSS, Geist and Geist Mono self-hosted via Astro Fonts, TypeScript, Biome, Playwright + axe-core, Lighthouse CI, html-validate. pnpm and Node >= 22.23.4 (required by Astro 7).

## Commands

| Command | What it does |
| --- | --- |
| `pnpm install --frozen-lockfile` | Install dependencies |
| `pnpm dev` | Astro dev server (not for audits) |
| `pnpm build` | Build to `dist/` (noindex build) |
| `pnpm build:production` | Build with `SITE_ENV=production` (the only indexable build) |
| `pnpm preview` | Serve `dist/` with GitHub Pages semantics on `http://127.0.0.1:4321` |
| `pnpm lint` / `pnpm format` | Biome check / write fixes |
| `pnpm check` | `astro check` typecheck |
| `pnpm test` | Unit tests (`node --test`) |
| `pnpm seo:check` | Validate `dist/` against the SEO rules (production build) |
| `pnpm validate` | html-validate over `dist/**/*.html` |
| `pnpm test:dist` | URL compatibility and release assertions on `dist/` |
| `pnpm test:e2e` | Playwright + axe WCAG 2.2 AA on `dist/` |
| `pnpm lhci` | Lighthouse CI, mobile then desktop (`lhci:mobile`, `lhci:desktop`) |
| `node scripts/og-image.ts` | Regenerate `public/og/{es,en}.png` (needs Chrome) |

Run the production checks in order: `pnpm build:production`, then `pnpm seo:check`, `pnpm validate`, `pnpm test:dist`, `pnpm test:e2e`, `pnpm lhci`.

## Project structure

```
src/pages/          Spanish routes (/), src/pages/en/ English mirror, 404, robots, sitemap
src/layouts/        BaseLayout (head, nav, footer)
src/components/     Astro components by area (home, about, projects, redirect, pixel-hero, ...)
src/i18n/           createT and locale helpers
messages/           es.json and en.json: every user-facing string
src/lib/seo/        <Seo>, <JsonLd>, JSON-LD builders (vendored from product-sites)
src/styles/         global.css: design tokens and component CSS
public/             static files served as-is, including the legacy store-linked pages
scripts/            seo-check, lighthouse.cjs, serve-dist.ts, og-image.ts
tests/              unit, dist (URL contract), e2e, fixtures
```

## Reins redirects

The Reins setup guide moved to <https://reins.endersonvizc.dev>. GitHub Pages cannot send HTTP redirects, so `/reins/` (ES) and `/en/reins/` (EN) are static pages (`src/components/redirect/ReinsRedirect.astro`) with a meta refresh to `/es/guide/` and `/guide/` on the new site, a canonical to the target, `noindex`, a visible link, and one hashed inline script that keeps `?network=` and the `#anchor`. They are excluded from the sitemap and carry no hreflang. `public/privacy/reins.html` (referenced by the App Store) is untouched.

## i18n

Spanish is the default locale at `/`, English lives under `/en/`. Each page has hreflang alternates and `x-default`, and the language switcher links to the counterpart page. Strings live in `messages/es.json` and `messages/en.json` and are read with `createT`; a unit test keeps both files in sync. URLs always end with a trailing slash.

## SEO and quality gates

Every indexable page has a canonical URL on `endersonvizc.dev`, hreflang, Open Graph/Twitter tags with a 1200x630 image, and JSON-LD. The sitemap and robots.txt are generated; builds without `SITE_ENV=production` are noindex. A hash-based CSP is emitted as a `<meta>` tag.

The legacy pages in `public/{privacy,support,terms,child-safety,apps}` and `public/app-ads.txt` are linked from app store listings and must stay byte-identical at the same URL (`tests/dist/url-compat.test.ts`).

Lighthouse budgets (mobile and desktop, median of 5): performance >= 0.95, accessibility / best practices / SEO = 1, LCP <= 2.5 s, TBT <= 200 ms, CLS <= 0.1; warnings for JS > 30 KB, CSS > 20 KB, fonts > 60 KB.

## Hosting and deploy

GitHub Pages with the custom domain in `public/CNAME`. `.github/workflows/ci.yml` runs lint, typecheck, unit tests, the production build, SEO check, HTML validation, dist tests, Playwright + axe and Lighthouse CI on every pull request and push; a push to `main` deploys `dist/` to GitHub Pages only after all gates pass. GitHub Pages cannot set response headers, so security policy is limited to the CSP meta tag.

## Working with coding agents

See [AGENTS.md](AGENTS.md) (rules, mandatory workflow, Definition of Done), [DESIGN.md](DESIGN.md) (design system) and `.agents/skills/` (skills).
