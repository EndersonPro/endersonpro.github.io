---
version: alpha
name: endersonvizc-dev-design
description: Design system of endersonvizc.dev as implemented in src/styles/global.css. A warm off-white ground (light) or near-black ground (dark), near-black ink, one orange accent, Geist and Geist Mono self-hosted, oversized heavy display type, hairline rules, pill buttons, and a pixel-art app-factory hero. Every value below is read from the CSS; the CSS is the source of truth.

colors:
  light:
    ground: "#f2f1ec"
    ink: "#0e0e0c"
    ink-2: "#57564f"
    ink-3: "#65645d"
    line: "#d6d4cc"
    accent: "#ff4a1c"
    accent-text: "#b8320e"
    accent-large: "#f84519"
    night: "#0e0e0c"
    night-ink: "#f2f1ec"
    night-2: "#9b998f"
    night-line: "#2a2a27"
  dark:
    ground: "#0f0f0d"
    ink: "#f1efe8"
    ink-2: "#a6a49b"
    ink-3: "#8a887f"
    line: "#2c2b27"
    accent: "#ff5a2e"
    accent-text: "#ff5a2e"
    accent-large: "#ff5a2e"
    night: "#f1efe8"
    night-ink: "#0f0f0d"
    night-2: "#57564f"
    night-line: "#d6d4cc"

typography:
  sans: "Geist (variable, 300-900), fallbacks ui-sans-serif, system-ui"
  mono: "Geist Mono (400-500), fallbacks ui-monospace, monospace"

rounded:
  sm: 8px
  pill: 9999px

spacing:
  margin: "clamp(20px, 4.5vw, 72px)"
---

# Design system

This document describes what `src/styles/global.css` and the components in `src/components/` actually implement. If the CSS and this file disagree, the CSS wins: fix this file. It replaces an earlier document of an unrelated "xAI" palette that never matched the site.

## Tokens

Light is the default. Dark is applied with `data-theme="dark"` on `<html>`, set before first paint by the inline bootstrap in `BaseLayout.astro` from `localStorage.theme`, else from `prefers-color-scheme`, falling back to light. Dark also sets `color-scheme: dark`.

| Token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `--ground` | `#f2f1ec` | `#0f0f0d` | Page background |
| `--ink` | `#0e0e0c` | `#f1efe8` | Primary text, primary button fill |
| `--ink-2` | `#57564f` | `#a6a49b` | Secondary text |
| `--ink-3` | `#65645d` | `#8a887f` | Tertiary text (labels, meta) |
| `--line` | `#d6d4cc` | `#2c2b27` | Hairline borders and rules |
| `--accent` | `#ff4a1c` | `#ff5a2e` | Brand orange: focus ring, fills, selection, decorative marks |
| `--accent-text` | `#b8320e` | `= --accent` | Accent for small text |
| `--accent-large` | `#f84519` | `= --accent` | Accent for large text (>= 24 px) |
| `--night` | `#0e0e0c` | `#f1efe8` | Background of the inverted "method" band |
| `--night-ink` | `#f2f1ec` | `#0f0f0d` | Text on the night band |
| `--night-2` | `#9b998f` | `#57564f` | Secondary text on the night band |
| `--night-line` | `#2a2a27` | `#d6d4cc` | Rules on the night band |

WCAG AA adjustments (documented in the CSS comments):

- `--ink-3` was darkened from `#8a8880` (3.1:1) to `#65645d` in light, and lightened from `#78766e` (4.2:1) to `#8a887f` in dark, to reach 4.5:1 on the ground and on cards.
- `--accent-text` exists because the brand orange is only 2.7-3:1 on the light ground; `#b8320e` is >= 4.8:1 for small text. In dark the plain accent already passes, so it aliases `--accent`.
- `--accent-large` is `#f84519`, a hair deeper than the brand orange, to reach 3:1 for text of 24 px and up.

Derived aliases (used by the Reins guide, code blocks and table of contents): `--canvas` (= `--ground`), `--canvas-soft` (`--ink` 5% over ground), `--canvas-card` (`--ink` 3% over ground), `--canvas-mid` and `--hairline` (= `--line`), `--body` (`--ink` 84% over ground), `--body-mid` (= `--ink-2`), `--primary` (= `--ink`), `--on-primary` (= `--ground`), `--accent-sunset` (= `--accent`), `--accent-sunset-soft` (= `--accent-text`), `--border-btn` and `--border-btn-hover` (`--ink` 25% / 60% transparent). Do not add new hardcoded colors; add a token with a checked contrast ratio.

## Typography

- Geist (sans) and Geist Mono (code, labels) are self-hosted through the Astro Fonts API (`astro.config.ts`: fontsource provider, latin subset, `display: swap`, metric fallbacks). CSS variables `--font-geist` and `--font-geist-mono` feed `--font-sans` and `--font-mono`. No third-party font requests.
- Weights in use: 400, 500, 550, 600, 650, 700, 750, 800, 850 (Geist is a variable font; Geist Mono 400-500). Headings lean heavy.
- Display scale is fluid: hero name `clamp(56px, 20.5vw, 360px)`, weight 850, letter-spacing -0.065em; hero statement `clamp(28px, 3.3vw, 52px)`, weight 650, -0.035em; section titles `clamp(44px, 7vw, 112px)`, weight 800, line-height 0.92. Body is 16px / 1.5.
- Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`.

## Spacing, shape, motion tokens

- `--margin: clamp(20px, 4.5vw, 72px)` is the horizontal page gutter (nav, sections, footer). Home sections are separated by `clamp(96px, 14vh, 168px)`.
- Radii: `--radius-sm: 8px` (cards, skip link), `--radius-pill: 9999px` (buttons, language switch, nav logo); a few components use 4px, 26px, 38px or 50%.
- Easing: `--ease: cubic-bezier(0.25, 0.46, 0.45, 0.94)`, `--spring: cubic-bezier(0.2, 0.8, 0.2, 1)`. Theme changes transition `background` and `color` over 0.35s.
- Focus: `:focus-visible` is a 2px `--accent` outline with 3px offset. Selection is `--accent` at 35%. Small controls such as the language buttons keep a 24px minimum box (WCAG 2.2 target size).

## Components

- App shell: `.app` column (nav, `main#main`, footer), skip link first in the tab order, `frame="page"` (portfolio) or `frame="container"` (docs).
- Nav (`.nav`): sticky, `--ground` at 82% with 14px backdrop blur; pill logo, menu links, language switch (real links to the counterpart page), theme toggle, mobile toggle that opens a menu and closes on Escape.
- Buttons (`.btn`): pill; primary (`.btn--ink`/`.btn_primary`) is `--ink` on `--ground` and turns `--accent` with white text on hover; secondary (`.btn--line`/`.btn_secondary`) is outlined and fills with `--ink` on hover.
- Hero (`.hero`): oversized name, a statement with an emphasized word, actions, and an aside. The pixel-art app-factory (`PixelHero.astro` plus a vanilla TS controller in `src/components/pixel-hero/`) draws a canvas scene (agents, items, timeline) with a pause control; with reduced motion it renders one still frame and hides the control. It reserves its box so it causes no layout shift, and the LCP element stays the `h1`.
- Flow diagram (`.flow`, `.product-node`): an SVG flow with a running ring and a pulse; hover highlights nodes; vertical variant on small screens.
- Development loop (`.loop__grid`): orbit animation, counters, and a test-suite list whose rows tick one by one when scrolled into view (all rows shown passed with reduced motion).
- Products (`.products`, `.product`): numbered rows with name, description, meta, icon, store links and screenshots strip.
- Tools (`.tools`) and Method (night band): `.steps` is a four-column grid on `--night`, with two opposing `.marquee` tracks of words (animation `slide`).
- Experience, About (`.about`, sidebar card, timeline `.timeline__item`) and Contact (`.contact__big`) sections; `.page-head` and project rows for the Projects page; profile photo from `src/assets/img/profile.webp`.
- Docs (Reins guide, `.docs__*`): container layout with a table of contents (`.toc`), code blocks (`.code-block` with label, copy button and prompt/line styling, Prism tokens because Shiki would emit inline styles), notes, doc and external links, network-mode tabs driven by `?network=`.
- Footer.

## Motion

- Everything animated respects `prefers-reduced-motion`: under `reduce`, smooth scrolling is off, the flow ring/pulse, marquee tracks and suite ticker stop, and all transitions are removed (`* { transition: none !important }`).
- Page transitions use cross-document View Transitions only under `prefers-reduced-motion: no-preference`: `@view-transition { navigation: auto }`, old root fades out in 0.18s (`page-out`), new root fades in over 0.25s while moving up 12px (`page-in`). This replaced the former framer-motion route fade.
- Decorative motion needs a purpose; no autoplaying motion without a way to stop it (pixel hero pause).

## Tailwind v4 mapping

`global.css` imports only `tailwindcss/theme.css` (layer `theme`) and `tailwindcss/utilities.css` (layer `utilities`), without Tailwind's preflight, because the hand-written reset and component CSS stay unlayered and win over utilities. `@theme inline` clears the default palette (`--color-*: initial`) and maps: `ground`, `ink`, `ink-2`, `ink-3`, `line`, `accent`, `night`, `night-ink` to the matching CSS variables (so `bg-ground`, `text-ink`, `text-accent`, `border-line` follow the active theme), plus `font-sans` and `font-mono` to the Geist variables. Use utilities for new code; do not use them to override component styles.

## Responsive

Breakpoints in the CSS: 1000px and 700px for the main layout, 900px and 600px for the docs page. Layouts must work from 320px and at 200% zoom with no horizontal overflow (checked by the e2e suite at 360, 768 and 1280).
