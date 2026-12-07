# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: companies that hire. Recruiters, engineering managers and technical leads evaluating a senior mobile / product engineer. They arrive from LinkedIn, a CV link or a search for the name, skim on a phone or a laptop between other candidates, and need to decide quickly whether he is senior, credible and worth contacting. Success: they reach out on LinkedIn for a conversation.

Secondary (confirmed by existing content, not the main target): users of his apps who land on product pages and the Reins setup guide (`/reins/`), and developers looking at his open tools.

## Product Purpose

The personal site of Enderson Vizcaino (`https://endersonvizc.dev`), a software engineer based in Colombia. It exists to show a hiring audience a senior engineer with 7+ years in mobile apps who today designs, builds and ships his own products working with AI coding agents. Success means a qualified hiring contact via LinkedIn; secondary success is visitors reaching his products' own landings and stores.

## Positioning

Senior experience first: 7+ years shipping mobile and cloud software at real companies (Siigo, Melonn, Condor Labs), with AI agents as a multiplier rather than the headline. The proof a neighbouring candidate cannot truthfully copy is the combination of that track record with four of his own apps live in the App Store / Google Play, built with an agent workflow he designs and supervises ("Diseño el sistema. Los agentes construyen. Yo publico.").

## Operating Context

- Visitors evaluate him alongside other candidates, often on mobile, often from LinkedIn.
- The site is bilingual: Spanish at `/` (default), English under `/en/`; both must carry the same facts.
- His products each get their own landing over time (e.g. `https://clari.endersonvizc.dev`, live). The portfolio acts as a hub: a short presentation of each product linking to its landing when it exists and to its store listings. `reins.endersonvizc.dev` does not resolve yet; until it does, Reins links to the in-site guide and stores.
- The Reins setup guide (`/reins/`) is read by app users following installation steps, not by recruiters.

## Capabilities and Constraints

- Pages: home, projects, about, Reins guide, 404; ES and EN.
- Contact: LinkedIn only (`https://www.linkedin.com/in/endersonvizcaino/`), by owner decision. No public email. GitHub (`https://github.com/EndersonPro`) is a secondary link.
- Static Astro site on GitHub Pages (see AGENTS.md): zero JS by default, hash-based meta CSP (no inline style attributes), self-hosted fonts, Lighthouse and WCAG 2.2 AA budgets, 44 px touch targets.
- Store-linked legacy legal pages under `/privacy/`, `/support/`, `/terms/`, `/child-safety/`, `/apps/` and `/app-ads.txt` must stay byte-identical at their URLs.
- Never link private repositories (the Reins source repo is private; the public Homebrew tap is fine).
- Undecided: whether the other products (Reins, Infinity, Pear Music) get their own landings and when.

## Brand Commitments

- Name: Enderson Vizcaino; short mark "EV." with an orange period.
- Tagline in use: "Diseño el sistema. Los agentes construyen. Yo publico." / "I design the system. Agents build it. I ship."
- The pixel-art "app factory" hero (his own pipeline shipping his real apps) is the most personal element of the current site; any redesign decides its future explicitly.
- Copy voice today: first person, plain, concrete, no hype; strings live in `messages/es.json` and `messages/en.json`.

## Evidence on Hand

- Experience (messages + `src/components/home/Home.astro`, `src/components/about/About.astro`): Siigo — Flutter Developer Senior (2025, current); Melonn — Mobile Dev Lead (2024–2025) and Cloud Engineer (2021–2024); Condor Labs — Software Engineer (2020–2021); SuperPesos, JQAgencia, freelance (2017–2020).
- Education: Ingeniero de Sistemas, Universidad Del Magdalena. Certification: AWS Developer Associate.
- Own products (`src/lib/portfolio-data.ts`): Clari (App Store, landing at clari.endersonvizc.dev), Reins (App Store + Android closed beta, setup guide), Infinity (App Store + Google Play), Pear Music (Google Play); real icons and localized screenshots in `src/assets/img/`.
- Open tools: perfscope (Dart, pub.dev), flutree (Go, MCP), codex-imagegen-cli.
- Client work: Melonn Drivers, Melonn Ops, EstarBien Uninorte, Solutoday.
- Profile photo: `src/assets/img/profile.webp`.
- Absent, must not be fabricated: testimonials, client logos used as endorsements, download or revenue metrics, ratings, salary or availability claims, a public email address.

## Product Principles

1. Seniority is shown, not claimed: real roles, real products, real store listings, concrete method.
2. A recruiter must understand who he is and how to contact him within the first screen.
3. Products are proof and a doorway: each one briefly, then out to its own landing or store.
4. Same facts in both languages; nothing on the site that he cannot back up.
5. Fast, accessible and readable on a phone first.

## Accessibility & Inclusion

WCAG 2.2 AA across the site (enforced by axe in CI), visible focus, 44 px touch targets, `prefers-reduced-motion` honoured (the hero becomes a still frame), usable at 320 px and 200% zoom.
