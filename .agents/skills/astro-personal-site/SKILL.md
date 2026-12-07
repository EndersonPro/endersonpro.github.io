---
name: astro-personal-site
description: Add or change a page, section or copy of this personal site (Astro, Tailwind v4 tokens, ES at / and EN under /en/). Use when asked to "add a section", "edit the home/about/projects/Reins page", "add a page" or "change the copy".
---

Adapted from product-sites .agents/skills/astro-landing-page @ be352828 (renamed). Dropped from the original: content collections for blog/changelog/docs (this site has none) and `@product-sites/*` shared packages (everything lives in `src/`).

# Astro personal site (repo procedure)

Always-true rules (tokens, no React, i18n, trailing slash, budgets, no invented content, legacy pages untouched) are in `AGENTS.md`. This skill is the procedure.

## Where things live

- Routes: `src/pages/**` for Spanish (`/`, `/about/`, `/projects/`, `/reins/`) and `src/pages/en/**` for the English mirror. Pages are thin: set `locale`, call `createT`, build JSON-LD and render one component inside `BaseLayout`.
- Layout: `src/layouts/BaseLayout.astro`. Props: `locale`, `path` (unlocalized, e.g. `/reins/`), `title`, `description`, `noindex`, `ogImage`, `ogType`, `jsonLd`, `frame` (`page` | `container`), `bare`. It renders `<Seo>` (canonical, hreflang, OG/Twitter), fonts, nav, footer and the theme bootstrap. Do not duplicate head/meta logic.
- Components: `src/components/<area>/<Name>.astro` (areas today: `home`, `about`, `projects`, `reins`, `nav`, `footer`, `pixel-hero`, `flow-diagram`, `loop-section`, `toc`, `code-block`). Pure helpers sit next to them as `kebab-case.ts`.
- Copy: `messages/es.json` and `messages/en.json` read through `createT(locale)` from `src/i18n/index.ts`. Both files must have the same keys and `{param}` placeholders (parity test in `tests/unit`). Product and link data: `src/lib/portfolio-data.ts`.
- Styles: tokens and component CSS in `src/styles/global.css` (see `DESIGN.md`); Tailwind utilities map to the tokens via `@theme inline`.
- SEO: `src/site.config.ts` (identity), `src/lib/seo/` (`jsonld.ts` builders `personJsonLd`, `websiteJsonLd`, `profilePageJsonLd`, `breadcrumbJsonLd`; `Seo.astro`; `JsonLd.astro`).

## Procedure

1. Read the nearest existing page and copy its structure (for example `src/pages/reins/index.astro` and its `src/pages/en/reins/index.astro` twin).
2. Write both locales together: add keys to `messages/es.json` and `messages/en.json`, create the ES route and its `src/pages/en/...` mirror, link between them only through `localizedPath`/`alternates` from `src/i18n`. A page without a translation is a deliberate, documented exception.
3. Markup: one `<h1>`, ordered headings, real `<a>`/`<button>`, descriptive link text, `alt` on every image (empty `alt=""` only for decoration). Landmarks (`header`, `main`, `footer`) and the skip link come from the layout.
4. Style with existing tokens and utilities. No hardcoded hex, no new font families, no inline `style=""` attributes (hash-based CSP). A new color needs a token with a checked contrast ratio in `global.css`.
5. JavaScript: none by default. Prefer native HTML and CSS. A script needs a written reason, is a bundled `<script>` inside the component (not an inline handler), and must fit the JS budget. No React or other UI framework.
6. Images: `astro:assets` (`<Image>`/`<Picture>`) with width/height, sources in `src/assets/`. LCP image eager with `fetchpriority="high"`, the rest lazy.
7. Head/SEO: pass `title`, `description` (unique per locale) and `jsonLd` built with the builders above, using the `breadcrumbJsonLd` pattern for inner pages. Structured data must match visible content. New indexable pages are picked up by the generated sitemap; 404/OG pages stay `noindex` and are listed in `EXCLUDED_PATHS` in `astro.config.ts`.
8. Content honesty: placeholders for anything the owner has not provided. Never link private repositories (Reins is private) and link product sites only when the host answers 200.
9. Tests to extend: `tests/unit/**` for pure logic and message parity, `tests/dist/release.test.ts` for built-HTML assertions (links, product order, screenshots), `tests/e2e/site.spec.ts` (pages are discovered from `dist/`, so a new page gets axe/overflow/SEO checks automatically; add a spec for new interaction). Legacy files in `public/` are guarded by `tests/dist/url-compat.test.ts`; never touch them.
10. Validate: `pnpm lint`, `pnpm check`, `pnpm test`, then `pnpm build:production`, `pnpm seo:check`, `pnpm validate`, `pnpm test:dist`, `pnpm test:e2e`. Look at the page on the production build (`pnpm preview`, skill `web-design-review`); run `technical-seo-audit` / `lighthouse-audit` when the change affects head, assets or layout.

## Done checklist

- ES and EN render, hreflang and canonical correct, every internal link ends with a trailing slash.
- No new third-party request, console error, inline `style=""`, or horizontal overflow at 360 px.
- `DESIGN.md` or `AGENTS.md` updated if you added a pattern other pages should follow.
