---
name: endersonvizc-dev-design
description: «La línea», the design system of endersonvizc.dev. A senior career read as a transit line - bone ground, ink, one orange line for the career, green and blue branch lines for the products, signs as the component language. Every value is read from src/styles/global.css and src/styles/pages/*.css; the CSS is the source of truth.
colors:
  ground: "#f4f3ef"
  ink: "#121212"
  ink-2: "#4a4842"
  ink-3: "#5f5d56"
  line: "#d6d4cc"
  track: "#8f8c84"
  career-orange: "#ff4a1c"
  career-orange-text: "#b8320e"
  branch-green: "#0b6e4f"
  branch-blue: "#1d4e89"
  station-fill: "#ffffff"
  plate: "#ffffff"
  plate-mute: "#4a4842"
  sign: "#121212"
  sign-ink: "#ffffff"
  focus: "#1d4e89"
  night-ground: "#121211"
  night-ink: "#f1efe8"
  night-ink-2: "#b4b1a7"
  night-ink-3: "#9a978d"
  night-line: "#2c2b27"
  night-track: "#6b6962"
  night-green: "#3fbf8c"
  night-blue: "#6fa3e8"
  night-station-fill: "#121211"
  night-plate: "#1c1c1a"
  night-sign: "#f1efe8"
  night-sign-ink: "#121212"
  night-focus: "#8db8ff"
typography:
  display-terminus:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.5rem, 12.8vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.015em"
  section-title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.5rem, 5.2vw, 4rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
  station-name:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "2.375rem"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  year:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "'tnum' 1, 'lnum' 1"
  role:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.4375rem"
    fontWeight: 700
    lineHeight: 1.1
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.0687rem"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
  proof:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.35
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  sign: "10px"
  button: "8px"
  icon: "12px"
  pill: "9999px"
  round: "50%"
spacing:
  gutter: "clamp(1rem, 3.9vw, 3.5rem)"
  page-max: "1440px"
  section-top: "clamp(3.5rem, 8vw, 7rem)"
  touch: "44px"
  rail: "14px"
  branch-rail: "10px"
  stroke: "3px"
components:
  terminus-sign:
    backgroundColor: "{colors.sign}"
    textColor: "{colors.sign-ink}"
    rounded: "{rounded.sign}"
    padding: "10px 18px 10px 10px"
  platform-sign:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sign}"
    padding: "12px 14px 14px"
  button-cta:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
    height: "50px"
    padding: "0 14px"
  button-cta-hover:
    backgroundColor: "{colors.career-orange}"
    textColor: "{colors.ink}"
  chip:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
    height: "44px"
    padding: "0 14px"
  chip-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.button}"
    height: "44px"
  line-roundel:
    backgroundColor: "{colors.career-orange}"
    textColor: "{colors.ink}"
    rounded: "{rounded.round}"
    size: "44px"
  roundel:
    backgroundColor: "{colors.career-orange}"
    textColor: "{colors.ink}"
    rounded: "{rounded.round}"
    size: "60px"
  station:
    backgroundColor: "{colors.station-fill}"
    rounded: "{rounded.round}"
    size: "30px"
  station-current:
    backgroundColor: "{colors.career-orange}"
    rounded: "{rounded.round}"
    size: "38px"
  tag:
    backgroundColor: "{colors.career-orange}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "5px 9px 4px"
---

# Design System: endersonvizc.dev, «La línea»

## Overview

**Creative North Star: "La línea"**

A senior career read as a transit line. Every role is a station with its proof; every app of his own is a branch that leaves the line toward its store. The ground is bone paper in the day and near-black at night, the ink is a hard near-black (or warm off-white at night), and there is exactly one orange line, the career, that crosses the page. Products are green and blue branch lines; inactive track is grey. Components are signage: a terminus sign names the page, a platform sign holds the one action, stations are white dots with thick ink rings.

The voice is plain, concrete and municipal: names set large in a condensed signage grotesque, years in fixed tabular columns, proof lines in a quiet text face. Density is generous on the first viewport (desktop is one drawn diagram) and orderly below it (lists, tracks, fixed-slot facts). Nothing is decorative that does not help find, compare or act.

This world replaced an unseeded incumbent (Geist on cream, pill buttons, hairline rows); the previous system is in git history only.

**Key Characteristics:**
- One orange line (the career) is the only warm mark; green and blue are branches, grey is inactive track.
- Signs, not cards: dark terminus plates, white ink-ringed platform plates, ink buttons.
- Stations (white dot, thick ink ring) mark every list item that belongs to a route; the filled orange station is "you are here".
- Display type is condensed bold grotesque at large sizes with tabular figures for years.
- Flat: depth comes from borders, fills and ink rings, never from shadows.
- Horizontal drawn line at 80rem and up, vertical (reversed, newest first) below.

## Colors

A bone/ink base with a single orange line and two branch colours. Light is the day map; `html[data-theme="dark"]` is the same map at night. Hex values are normative in the frontmatter.

### Primary
- **Line Orange** (#ff4a1c): the career line, the current-station fill, line roundels, tags, hover fill of buttons, text selection. Same value day and night. Decorative or large (3.03:1 on bone, 5.6:1 on the night ground): every meaningful mark on it carries an ink ring or ink text.
- **Signal Orange Text** (#b8320e, day only): the small-text shade of the accent (5.4:1 on bone, 6.0 on the white plate). At night the accent is already AA (5.6:1) so `accent-text` equals Line Orange.

### Secondary
- **Branch Green** (#0b6e4f day, #3fbf8c night): Clari and Infinity branches (5.6:1 / 8.1:1), the green category line.
- **Branch Blue** (#1d4e89 day, #6fa3e8 night): Reins and Pear Music branches (7.6:1 / 7.2:1), the info note badge, the Reins roundel. Also the focus ring in the day (#1d4e89) with #8db8ff at night (9.3:1).

### Neutral
- **Bone** (#f4f3ef) / **Night Ground** (#121211): page ground. Ink on it 16.9:1 / 16.3:1.
- **Signage Ink** (#121212) / **Night Ink** (#f1efe8): text, rings, borders, buttons.
- **Ink 2** (#4a4842, #b4b1a7 at night): secondary text, 8.2:1 / 8.7:1.
- **Ink 3** (#5f5d56, #9a978d at night): tertiary stack and tool lines, 5.9:1 / 6.4:1.
- **Hairline** (#d6d4cc, #2c2b27): quiet dividers in the Reins guide.
- **Grey Track** (#8f8c84, #6b6962 at night): inactive line, nav connectors, spur and the dashed 404 track; 3.0:1 / 3.4:1 as graphics.
- **Plate** (#ffffff day, #1c1c1a night): platform signs, notes, code blocks, caption signs. Plate mute (#4a4842 / #b4b1a7) is 9.1:1 / 8.0:1 on it.
- **Sign** (#121212 day, #f1efe8 night): the terminus plate inverts with the theme.
- **Station Fill** (#ffffff day, #121211 night).

### Named Rules
**The One Line Rule.** Orange is the career line and its "you are here" marks. It is not a general highlight: no orange body text, no orange links, no orange section decoration outside the line, a station, a roundel, a tag or a hover fill.

**The AA Shade Rule.** Orange as small text uses `accent-text` (#b8320e in the day). Raw orange (#ff4a1c) is for fills, the rail and large text only (the 34px "EV." period). Ink on orange is 5.6:1 and is the only text pairing allowed on an orange fill.

**The Branch Colour Rule.** Green and blue belong to products and categories, never to chrome. Grey track means inactive or not yet a line.

## Typography

**Display Font:** Barlow Condensed 700 (fallback Arial Narrow, sans-serif), self-hosted through the Astro Fonts API.
**Body Font:** Barlow 400 (fallback ui-sans-serif, system-ui, sans-serif), self-hosted.
**Mono:** the system monospace stack, only for code in the Reins guide; nothing downloaded.

**Character:** transit signage. The condensed bold grotesque sets names, years, buttons and labels; the matching text face carries sentences. Barlow was drawn from the same signage tradition so the pair reads as one system. Only two files ship: weight 700 and 400.

### Hierarchy
- **Terminus h1** (700, clamp(2.5rem, 12.8vw, 3.5rem) mobile, up to 6rem on the desktop line, line-height 0.9, -0.015em): the person or page name on the dark sign. Projects and About h1 use clamp(3rem, 9vw, 5.5rem); the Reins title clamp(2.75rem, 11vw, 4.5rem).
- **Section title** (700, clamp(2.5rem, 5.2vw, 4rem), 1, -0.01em): max 20ch, under a 3px ink rule. Page sub-sections use clamp(2rem, 4.4vw, 3rem).
- **Station name** (700, 2.375rem vertical, fit to column on the horizontal line, 0.92): role names, product names (clamp(2.5rem, 4.4vw, 3.5rem) on branches).
- **Year** (700, 1.625rem, tabular and lining figures): fixed columns.
- **Role / lede role** (700, 1.4375rem, 1.1) and **label** (700, ~1.07rem, 1.1): buttons, chips, statuses, stacks.
- **Body** (400, 1rem, 1.45): lede and descriptions use ink-2, max 62ch; Reins prose is capped near 70ch.
- **Proof** (400, 0.9375rem, 1.35): station proof lines, ink-2, 40ch.
- **Code** (mono, 0.875rem, 1.65).

### Named Rules
**The Names Are Signs Rule.** Display type is bold condensed, tight (-0.01em to -0.015em), and set large. It is never tracked out and never set in capitals; there are no eyebrow or kicker labels.

**The Tabular Years Rule.** Years and counts use `tnum` and `lnum` in fixed columns so the line reads as a timetable.

**The Floor Rule.** Text never shrinks below its rem floor when the desktop diagram scales (`max(1rem, 17u)` and the like). Readability wins over fidelity to the drawn grid.

## Layout

A content column of at most 1440px with a fluid gutter `clamp(1rem, 3.9vw, 3.5rem)`. Sections open with `clamp(3.5rem, 8vw, 7rem)` of air and a 3px ink rule over the title.

**Breakpoints** (from the CSS): 47.5rem (nav collapses to the menu button; tools spur turns three-up), 40rem (screenshots four-up), 56.25rem (method steps horizontal), 60rem (projects stop facts in columns), 64rem (Reins guide gets a sticky 16rem table-of-contents column beside a 50rem body), 68.75rem (branch two-column), **80rem (the home line becomes horizontal)**.

- **Horizontal line (>= 80rem):** the first viewport is a 1440 x 712 design grid scaled with the viewport (`--u` = min(100cqw, 1440px) / 1440). The orange rail (14u thick, min 10px) crosses the full width at 341u; seven stations sit in 190u columns starting at 56u; the platform sign anchors to the right gutter above the 2025 station with a 6px connector stub to its dot; four SVG branch paths drop to app icons at 636u.
- **Vertical line (< 80rem):** one column of stations, reversed (newest, Siigo, first) by `column-reverse`, the orange 14px track at left; the DOM is always the chronological ordered list.
- Below the first viewport: stacked sections with tracks on the left (3.5rem indent) that turn horizontal on wide screens (spur list, method steps).
- Targets are 44px minimum (2.75rem) everywhere; layouts work at 320px and 200% zoom.

## Elevation & Depth

Flat. There are no drop shadows. Depth is the sign's border or fill, the ink ring of a station, and the stacking of the line behind the stage. Two non-shadow exceptions use a zero-blur `box-shadow` as a ring: a 4px orange ring around the About photo and a 1px 14% ink hairline around store screenshots. They are rings, not depth.

### Named Rules
**The Flat Signage Rule.** Bordered signs (platform signs, notes, code blocks, chips) never carry a shadow. A sign is either a solid fill (terminus) or a 3px ink border on a plate.

## Shapes

Signage geometry: 10px corners for signs and plates, 8px for buttons, chips, tabs and code blocks, 12 to 16px for app icons (always on a white tile with a 3 to 4px line-colour outline), 50% for stations, roundels and line buttons, 9999px only for the tag. Strokes are heavy and consistent: **3px** ink borders on chips, roundels, platform signs and notes; **4px** station rings on the nav, **6px** on the main stations, 5px on small ones; the line itself is 14px (career rail), 10px (branch), 8px to 10px (spur, method), 4px (nav connector, TOC track). Tracks are square-ended; the siding ends in a buffer stop (a 14px ink bar).

## Components

### Terminus sign
Dark plate (#121212 day, inverts to #f1efe8 at night), 10px radius, padding 10px 18px 10px 10px. Holds a 60px orange roundel (92u on the desktop line) carrying "EV" and the h1. Names every page head: home, projects, About (with the photo as the round badge), Reins (blue roundel), 404 ("out of service", both languages as one pair over a bordered plate).

### Platform sign ("Estás aquí")
White plate (#1c1c1a at night), 3px ink border, 10px radius, padding 12px 14px 14px, with a 6px ink stub down to its station. Holds the current role, a pill tag, and the primary action (LinkedIn). The contact plate at the end of the home page and the About contact are the same sign.

### Stations
White (night-ground) dot with a 6px ink ring, 30px; the current one is 38px and filled orange. Nav stations are 16px with a 4px ring, joined by 34 x 4px grey track; `aria-current="page"` fills the dot orange. Hover underlines the label with a 3px orange rule.

### Rails and branches
Career rail: 14px orange. Branch: 10px in the branch colour (`--c`), ending in the product icon with a 4px outline. Spur: 8px grey. Method track: 10px ink. Projects stops: 10px line-colour track left of a station, facts in fixed columns.

### Route-dot nav
Display type 1.3125rem, stations joined by track; collapses below 47.5rem to a 44px ring menu button over a full-width list with a 3px ink bottom border (the stations stack with 4 x 10px connectors).

### Line roundels
44px circles with a 3px ink border: language (ES/EN, active fills orange with ink text) and theme toggle; hover inverts to ink.

### Buttons: signs
`.cta`: ink fill, ground text, 8px radius, 50px high (56px on the contact plate), display 1.21rem, arrow icon that nudges 4px on hover; hover fills orange with ink text. `.chip`: 44px, transparent with a 3px ink border; `.chip--solid` ink fill; hover on either inverts or fills orange. Reins tabs and the pixel toggle follow the same recipe.

### Plates, tags and notes
Plate: 3px border, 10px radius, white fill. Tag: orange pill, ink text, display 0.93rem. Notes: plate with a 1.75rem blue "i" badge or an orange "!" badge.

### Code sign
2px ink border, 8px radius, plate fill; an ink caption bar (display 1rem, normal case, no tracking) and a 2.75rem copy gutter with a 2px ink divider that fills orange on hover. Prompt glyphs use `accent-text`.

### Route TOC
Reins sticky list: 4px grey track, 20px stations with 3px rings, the current one filled orange with bold ink text; mobile folds under a sign-style summary.

### Depot ("Taller")
The pixel-art app factory, kept as the line's depot: a spur of the career rail arrives from the page edge to a 38px orange station beside the section title; the scene stands on a 14px orange siding that ends in a buffer stop. A caption plate with a live station (orange when running) and a 44px pause toggle sits under it. The scene itself is untouched pixel art.

## Do's and Don'ts

### Do:
- **Do** use the display face at weight 700 for every name, year, button and label; Barlow 400 for sentences.
- **Do** mark every route-like list with stations: white dot, thick ink ring, the track in a line colour.
- **Do** carry meaning on orange with ink text or an ink ring, and use `accent-text` (#b8320e) for any small orange text in the day.
- **Do** keep the DOM chronological; reverse visually with CSS on the vertical line.
- **Do** keep 44px targets, the 3px focus ring (`--focus`, 3px offset) and the skip link.
- **Do** read every colour through the tokens in `global.css`; the only literals are the fixed inks (#121212 on orange) and white icon tiles.
- **Do** pause the depot when it is off screen, the tab is hidden, the user pauses it, or reduced motion is on.

### Don't:
- **Don't** add side stripes (a coloured border-left/right on a card or callout) to signal state; use a station, a badge or a full border.
- **Don't** use tracked-out capitals, eyebrow or kicker labels; labels are normal case with no wide tracking.
- **Don't** put shadows on bordered signage; the world is flat.
- **Don't** use orange for body text, links or section decoration; the line colour is the career.
- **Don't** use small orange text on bone in the day (3.03:1); it fails. Use the darker AA shade.
- **Don't** set display type under its rem floor on the scaled desktop line.
- **Don't** add infinite decorative motion, gradients, glassmorphism or emoji as icons.
- **Don't** introduce a third typeface or a third weight, or hardcode a colour that bypasses a token.

## Accessibility and Motion

- **Contrast** (WCAG, recorded in the CSS comments): ink on bone 16.9, ink-2 8.2, ink-3 5.9, accent-text 5.4, ink on orange 5.6, white on ink 18.7, blue 7.6, green 5.6, focus 7.6, track 3.0 (graphics). Night: ink 16.3, ink-2 8.7 (7.9 on the sign), ink-3 6.4, orange 5.6, focus 9.3, green 8.1, blue 7.2, track 3.4.
- **Focus:** 3px solid `--focus` ring, 3px offset, on every interactive element; on the end sign the ring is orange.
- **Reduced motion:** transitions are disabled globally; the line's draw-in animations and the cross-document fade only run under `prefers-reduced-motion: no-preference`; the pixel depot freezes on a still frame.
- **Motion that exists:** one orchestrated moment on the home line (the rail draws in 0.9s, the four branches follow staggered from 0.7s at 0.12s steps; vertical track draws down below 80rem), button and chip colour transitions 0.2 to 0.25s, a 4px arrow nudge, menu-bar rotation, a page fade (0.18s out, 0.25s in with a 12px rise), easing `cubic-bezier(0.16, 1, 0.3, 1)` (out) and `cubic-bezier(0.25, 0.46, 0.45, 0.94)` (page fade). No loop runs outside the depot.
- **Depot pause:** a toggle (`aria-pressed`) pauses the scene; it also stops off screen and in a hidden tab.
- **Themes:** the light/dark toggle sets `data-theme` before paint; both have documented ratios and the same structure.
