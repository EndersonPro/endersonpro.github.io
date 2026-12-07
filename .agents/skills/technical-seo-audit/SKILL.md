---
name: technical-seo-audit
description: Audit technical SEO of this site on its PRODUCTION build. Use when asked to "audit SEO", "check meta/canonical/hreflang/sitemap/robots", "validate structured data / JSON-LD", "why is this page not indexable", or before shipping any page, head, i18n or content change.
---

Adapted from product-sites .agents/skills/technical-seo-audit @ be352828.

# Technical SEO audit

Rules and rationale live in the vendored `seo` and `schema` skills. This skill is the repeatable procedure and the output format. Do not restate those rules here. Dropped from the original: `_headers`/response-header checks (GitHub Pages cannot set headers, the CSP is a `<meta>` tag from Astro `security.csp`).

## Procedure

1. Build production output. `SITE_ENV=production` is mandatory: without it every page is noindex and robots disallows all.
   `pnpm build:production && pnpm seo:check` (runs `node scripts/seo-check/cli.ts dist --env production`).
2. Read the report. Each finding is `[rule] message` grouped by file. Errors must be fixed in source (page, `src/site.config.ts`, `src/lib/seo/`), never by editing `dist/` and never by relaxing the checker.
3. Run the HTML validator: `pnpm validate`, and the URL contract: `pnpm test:dist` (legacy pages byte-identical, 200/301/404 behaviour).
4. Inspect the rendered pages, not only the HTML source: `pnpm preview` (serves `dist/` with GitHub Pages semantics on `http://127.0.0.1:4321`; `node scripts/serve-dist.ts dist <port>` for another port), then use Chrome DevTools MCP (`new_page`, `evaluate_script` for title, meta description, canonical, robots, `hreflang` links, `h1` count, parsed JSON-LD; `list_network_requests` for status). Also confirm `/robots.txt`, `/sitemap.xml`, the 404 status and that `/reins` redirects to `/reins/`, in ES (`/`) and EN (`/en/`).
5. Manual validators (need internet and a public URL, so they apply after a human-approved deploy, or by pasting the page source into the tools): Google Rich Results Test, Schema Markup Validator (validator.schema.org). Say explicitly which of these you could not run. Search Console and Bing Webmaster checks belong to the owner.
6. Interpret with `seo` / `schema`: eligibility is not guaranteed, FAQ no longer earns Google rich results, no ranking promises, no fake ratings/reviews/prices.
7. Stop the server you started.

## Output

Report: build command and commit, pages audited (ES + EN), table of findings `severity | rule | file or URL | fix`, checks not run and why. Fixes go through the normal modification flow in `AGENTS.md`; re-run step 1 after each fix until clean.
