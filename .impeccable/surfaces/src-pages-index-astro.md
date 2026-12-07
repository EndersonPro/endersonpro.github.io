---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: ["src/pages/en/index.astro","src/pages/projects/index.astro","src/pages/about/index.astro","src/pages/reins/index.astro","src/pages/404.astro"]
---

# Surface brief: home (and site-wide world)

Scope: the home page (`src/pages/index.astro`, `src/pages/en/index.astro`) sets the world; projects, about, the Reins guide and 404 inherit it. Visitor mode: Persuade (home, projects, about); Read (Reins guide).

Audience and job: companies that hire (PRODUCT.md). Action: contact on LinkedIn. Proof: real roles with years, four own apps live in stores, the agent workflow.

Constraints: PRODUCT.md capabilities and constraints; AGENTS.md budgets (zero JS by default, hash CSP, no inline style attributes, WCAG 2.2 AA, 44 px targets, LCP is text). Legacy URLs untouched.

Memorable moment: the orange line that crosses the first viewport and stops at "Estás aquí", where the LinkedIn action waits.

Unresolved: the pixel-art factory is kept as the line's depot ("Taller") section, framed in the transit language; drop it if the owner prefers. JQAgencia, SuperPesos and freelance stations have no product-specific achievement on file; their proof lines describe scope and stack only.

## Direction contract

THESIS: A senior career read as a transit line: every role is a station with its proof, every own app a branch leaving the line. Refuses the developer-portfolio default of giant name, hairline rows and project cards.

OWN-WORLD: Bone ground #f4f3ef, ink #121212, a single orange line (#ff4a1c) for the career, green and blue branch lines for products, grey track for inactive segments; white station dots with thick ink rings; condensed transit-signage grotesque for station names set large, tabular figures for years in fixed columns; terminus signs and platform signs as the component language (nav, buttons, cards are signage).

STORY: The visitor reads who he is from the terminus sign, follows the line from 2017 to "Estás aquí" (Siigo), sees four apps branching off the line to the stores, and acts from the platform sign: "Escríbeme en LinkedIn". Below, each branch opens into its product and each station into its role.

FIRST VIEWPORT: Desktop 1440×900: top route-dot nav; ink terminus sign with "Enderson Vizcaino" (display, ~100 px) and the role line plus intro; the orange line crosses the full width at ~half height through seven stations in fixed columns (name large above, year tabular and proof line below); the "Estás aquí" platform sign over the Siigo station holds the primary action; four branch tracks drop from the end of the line to the app icons; the next section's heading shows at the fold. Mobile 390×844: vertical line, reversed (Siigo first), name, role and the LinkedIn action in the first screen.

FORM: Grounded candidate 6 of 7 (transit/route map), assigned by the roll; seed:aea0f18497d6997c. Raised by declined challengers: claim paired with proof per station (Bazaar), one colour floods the active segment (racing league), type as structure (alphabet storm), facts in fixed slots (nixie).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
