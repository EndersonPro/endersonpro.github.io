---
name: web-design-review
description: Review UI, visual design and accessibility of this site on its production build. Use when asked to "review the UI/design", "check accessibility / a11y / WCAG", "keyboard or screen-reader check", "is this AI slop", or after any change to layout, styles, tokens, components or copy.
---

Adapted from product-sites .agents/skills/web-design-review @ be352828.

`<scratch>` is a `mktemp -d` directory outside the worktree.

# Web design and accessibility review

This skill sequences the review and holds the project-specific checklist. The rules themselves come from the vendored skills: `web-design-guidelines` (UI rules), `accessibility` and `a11y-debugging` (WCAG 2.2, Chrome DevTools MCP a11y), `frontend-design` (anti-templated design). The site's own tokens (`src/styles/global.css`, `DESIGN.md`) win over generic "bold" advice. There is no separate accessibility-review skill: this one covers it. Dropped from the original: header checks (GitHub Pages cannot set response headers).

## Procedure

1. Production build, served with GitHub Pages semantics: `pnpm build:production`, then `pnpm preview` (background; `http://127.0.0.1:4321`; stop it at the end). Never review `pnpm dev`.
2. Automated first: `pnpm test:e2e` (axe-core WCAG 2.2 AA on every page at 360 and 1280 px in light and dark, overflow, 404, redirects, nav/theme/hero behaviour). Zero violations is the bar; fix, do not disable rules.
3. Screenshots with Chrome DevTools MCP: for widths 360, 768, 1280 (and 1536) call `emulate(viewport: "<w>x900x1")`, `take_screenshot(fullPage: true, filePath: "<scratch>/shots/<sha>/<name>-<w>.png")`, in ES (`/`) and EN (`/en/`), light and dark (the site has a theme toggle). Reset emulation afterwards.
4. Rules review: run `web-design-guidelines` over the changed `.astro`/CSS files; give findings as `file:line`.
5. Accessibility manual pass (what axe cannot judge):
   - Keyboard: Tab through the whole page (`press_key("Tab")` + `take_snapshot`). Order matches visual order, a visible focus ring on every control, skip link works, mobile menu closes with Escape, no traps, no hover-only content.
   - Screen reader semantics: `take_snapshot(verbose: true)` landmarks, one `h1`, heading order, accessible names for links/buttons/images, `<html lang>` per locale, meaningful link text.
   - Zoom/reflow: 200% zoom and 320 px width without horizontal scroll or clipped text. `emulate(prefersReducedMotion: "reduce")` leaves the pixel hero as a still frame with no pause control, and `prefersContrast`/`forcedColors` stay usable.
   - Targets and contrast: tap targets comfortable (~44 px), contrast from tokens (ratios documented in comments in `src/styles/global.css`), color is never the only signal.
6. Anti-slop review against the list in `AGENTS.md` (Design rules): generic gradient hero, three identical icon cards, filler copy, invented logos/metrics/testimonials, decorative motion, emoji icons. Check that the page says something specific and that all copy exists in both `messages/es.json` and `messages/en.json`.
7. Console and network: no console errors, zero third-party requests.

## Output

Findings table `severity | where (file:line or URL) | issue | fix`, screenshots paths, what was not checked (for example no real screen reader available). Fix regressions, then re-run steps 2-7 for the affected pages.
