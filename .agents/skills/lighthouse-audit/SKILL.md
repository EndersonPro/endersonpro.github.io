---
name: lighthouse-audit
description: Measure and compare web performance of this site on its production build with Lighthouse CI and Chrome DevTools MCP traces. Use when asked to "run Lighthouse", "audit performance", "check Core Web Vitals / LCP / CLS / TBT", "compare before and after", or after changes to assets, fonts, styles, scripts or layout.
---

Adapted from product-sites .agents/skills/lighthouse-audit @ be352828.

`<scratch>` is a `mktemp -d` directory outside the worktree (no scratch path may remain in the change).

# Lighthouse and performance audit

Budgets and thresholds are code: `scripts/lighthouse.cjs`, consumed by `lighthouserc.mobile.cjs` and `lighthouserc.desktop.cjs` (do not duplicate numbers here; also summarized in `AGENTS.md`). Interpretation guidance comes from the vendored `core-web-vitals` and `debug-optimize-lcp` skills.

## 1. Gate: LHCI over the production build

```bash
pnpm build:production
pnpm lhci            # mobile then desktop, 5 runs per page (or pnpm lhci:mobile / pnpm lhci:desktop)
```

- LHCI serves `dist/` with its own static server (`staticDistDir`): no compression or cache headers. Treat results as lab metrics of the HTML/CSS/JS/fonts, not of GitHub Pages delivery (redirects and 404 are covered by `pnpm test:e2e` and `pnpm test:dist`). Takes several minutes.
- Pages audited: every indexable built page in both locales (404, noindex pages and the legacy store-linked pages under `privacy/`, `support/`, `terms/`, `child-safety/`, `apps/` are skipped). Without `SITE_ENV=production` all pages are noindex and the run fails, so run `pnpm build:production` first.
- `LHCI_DIST_DIR=<path>` audits a copy of the build while `dist/` is rebuilt (e.g. `cp -r dist /tmp/dist-audit` outside the repo, then `LHCI_DIST_DIR=/tmp/dist-audit pnpm lhci:mobile`).
- Reports (HTML + JSON + manifest) go to `.lighthouseci/<preset>/` (git-ignored, filesystem target, never public storage). `error` assertions fail the run; `warn` ones (JS/CSS/font size) are budgets to keep or improve, report them.
- Chrome comes from `CHROME_PATH` or the first common install path.

## 2. Diagnose: DevTools trace on the served build

1. `pnpm build:production`, then `pnpm preview` (background, stop at the end).
2. `emulate(cpuThrottlingRate: 4, networkConditions: "Fast 4G", viewport: "390x844x3,mobile,touch")` (state the profile in the report; it is not identical to Lighthouse mobile).
3. `navigate_page` to the URL, `performance_start_trace(reload: true, autoStop: true, ignoreCache: true, filePath: "<scratch>/traces/<sha>/<name>.json.gz")`, then `performance_analyze_insight` with insight names listed in the trace response (`LCPBreakdown`, `RenderBlocking`, `CLSCulprits`, ...). Skip 0 ms items. Follow `debug-optimize-lcp` for LCP. On the home page the LCP element must be the `h1` text, not the pixel-hero canvas.
4. `list_network_requests`: request count, bytes, any third-party host, fonts/images formats and sizes.

## 3. Before/after comparison

1. Baseline = base commit in a git worktree placed as a sibling of the repo (`../endersonpro.github.io-worktrees/<name>`, not `/tmp`), own `pnpm install --frozen-lockfile`, own `pnpm build:production`. Candidate = working tree. Same Chrome, same machine state, nothing heavy running.
2. Run `pnpm lhci` in both (or the Lighthouse CLI 5+ times per key URL). Compare the MEDIAN of LCP, CLS, TBT, total JS/CSS/font bytes and request count; use the baseline's own spread to decide what is noise.
3. Report `metric | base | candidate | delta`, with artifacts under `<scratch>/perf/<base-sha>..<head-sha>/`. Remove the worktree and stop servers afterwards.
4. A fix is done only when the originally failing audit no longer reproduces on the production build. Never quote a single run as a result and never invent numbers.
