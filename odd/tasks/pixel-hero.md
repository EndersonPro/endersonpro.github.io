# Feature: pixel-hero

Objective: animated pixel-art hero for endersonvizc.dev where Enderson orchestrates dev agents in a loop.
Branch: `feat/pixel-hero` · Delivery: ask-on-risk (single PR expected) · Checks: `pnpm build`, `pnpm lint`, headless Chrome frame captures (no unit test runner in repo).

## Specs

- S1 — Loop story: "Mi personaje entra caminando a la escena", "Se sienta en su escritorio de trabajo", "Empiezan a activarse varios agentes de desarrollo en monitores y paneles", "Aparecen modales de aprobación de cambios, tool calls o deploys", "Mi personaje interactúa con esos modales de manera divertida, por ejemplo saltando sobre un botón “OK” o aprobando cambios de manera exagerada", "Aparecen partículas, checks y feedback visual", "El loop vuelve a comenzar de forma suave".
- S2 — Art: "Pixel art de alta calidad", "Estilo retro moderno tipo indie game", "No infantil, no genérico, no AI slop", "Resolución base baja con escalado pixel-perfect", "Uso coherente de paleta, sombras e iluminación".
- S3 — Scene: "Escritorio de desarrollador", "2 o 3 monitores", "terminales y paneles de agentes", "taza de café", "ambiente nocturno o tech cozy", "detalles visuales relacionados con software engineering y agentes", "incluir elementos sutiles de mi personalidad y branding".
- S4 — Micro-animations: "cursor de terminal parpadeando", "texto pseudo-código moviéndose", "modales animados", "partículas al aprobar", "humo o vapor de café", "luces suaves", "animación de idle mientras el usuario no interactúa".
- S5 — Tech: "totalmente open source", "sin APIs de pago", "ejecución local", "modular y mantenible", "responsive", "respetar prefers-reduced-motion", "buen rendimiento en desktop y mobile". Library wish list ("PXL, Pixelfx, Pixel Anims, Codixel y PixiJS o Canvas 2D"): only Canvas 2D/PixiJS exist as pixel-art render options (verified on npm 2026-11-30) → Canvas 2D, zero dependencies.
- S6 — "Integra el hero sin dañar la legibilidad del texto principal."

- S7 — 2026-11-30 user: "Necesito que lo mejores, necesito más densidad y detalle, menos espacio muerto, tal vez que se combine con el fondo de la web".
- S8 — 2026-11-30 user: "Lo puedes hacer mejor, yo sé que si, también ten en cuenta el modo Light de la web, mejor mi personaje".
- S9 — 2026-11-30 user: "Creo que podrías mejorar la animación y el escenario, te delo dejaré que decidas tú cómo queda mucho mejor mostrar mi trabajo con agentes en pixel art dale, como mejor te parezca, analízalo exhaustivamente".
- S10 — 2026-11-30 user approved ("Si") the proposed scene change: option 1, "La fábrica de apps".

## Tasks

- T1 — S1–S5: pixel engine (palette, sprites, font, rig, timeline, scene) + React component. Route: inline (no writer trigger: one unit). Status: done.
- T2 — S6: hero integration, i18n labels, pause control, reduced motion. Route: inline. Status: done.
- T4 — S7: diorama redesign (transparent surround, fixed 256×124, dense set dressing). Route: inline. Status: done.
- T5 — S8: bigger detailed character (14 px heads: ribbed beanie with tag, brows, eyes, nose, moustache/beard, lips, earring; 3 px arms; sneakers with orange tab; shoulder glance; grin on cheer) + daytime room for light mode (cream walls, oak, sky with sun and clouds, sunbeam, lights off) wired to <html data-theme>, theme-aware caption. Route: inline. Status: done.
- T6 — S9: agents as characters. New 22 s script: spec (live whiteboard) → finger-snap dispatch → 3 hover-bots (code/test/review, colour-coded) fly from the rack to stations, tool calls as speech bubbles, reviewer scan beam, ticks on the board → bots carry the PR card that opens the merge modal → deploy → users' hearts from the phone → bots orbit him, fly home; board wiped on exit. Status panel rows match bot colours; rack labelled AI. Route: inline. Status: done.
- T7 — S10: app factory scene. Conveyor: spec intake → code station (orange agent) → test arch (teal; zaps a bug on cycles 2 and 4) → review lamp (violet) → boxed with the real app icon → release gate → STORE portal; Enderson front-facing in a lit control booth pulls a lever (different celebration per app); SHIPPED counter and shelf of shipped icons; 24 s loop shipping Clari, Reins, Infinity, Pear Music. Desk modules removed. Route: inline. Status: done.
- T3 — S2: visual inspection + iteration with headless captures across the timeline, desktop and mobile. Route: inline. Status: done (3 iterations).

## Log

- L1 (2026-11-30, user, verbatim excerpt): "Crear un hero section llamativo, profesional y divertido donde yo aparezca en versión pixel art orquestando agentes de desarrollo." Full request in conversation; specs above quote it.
- L2: Concepts — A "Night Shift Desk" (cozy front-facing desk diorama, chosen: best clarity/perf, text stays outside the canvas), B "Agent Control Room" (isometric room with robot agents; lower readability at small sizes), C "Terminal Platformer" (side-scroller over modal platforms; most motion, competes with text, weak on mobile).
- L3: Likeness from profile photo: black beanie, tan skin, short dark beard, brown tee, forearm tattoo, watch, coffee mug. Brand: orange accent #ff5a2e, "EV." logo.
- L4: Engram mirror pending (memory tools unavailable in this session).
- L5: Iteration 1 findings: character hidden by chair and too small, neon "V" read as "U", boxy monitor halo, full-scene green flash looked like a bug, '#' glyph unreadable. Fixed: low-back chair, MAX_W 320 (bigger art pixels), rim light, string lights, solid translucent halo, flash limited to monitors, custom neon tubes, "PR 42".
- L6: Iteration 2 findings: negative walk frame index at t≈16.5 broke the exit walk (fixed with positive modulo); lamp and door dithering read as noise (replaced by translucent bands). Added front-facing cheer so the face/beard is visible.
- L7: Checks: `pnpm build` OK, `pnpm lint` OK (0 warnings), dev contact sheets via `?heroSheet=` at 290px and 208px (mobile) widths. Bundle +14 kB gzip, dev hooks tree-shaken from production.
- L8 (2026-11-30, user, verbatim): "Necesito que lo mejores, necesito más densidad y detalle, menos espacio muerto, tal vez que se combine con el fondo de la web"
- L9: Redesign as a cut-away diorama on a transparent canvas (blends with both themes, no dead side space). Added whiteboard with hexagonal-architecture sketch, wall clock, two frames, hanging plant, low bookcase with speaker and cactus, backpack, bin, cable loops, RGB PC tower, buzzing phone tied to agent pings, sticky notes, headphones; wooden slab edge and contact shadow. Checks: build + lint OK; sheets on dark and light backgrounds.
- L10 (2026-11-30, user, verbatim): "Lo puedes hacer mejor, yo sé que si, también ten en cuenta el modo Light de la web, mejor mi personaje"
- L11: Site is light by default (data-theme="dark" only for dark) → light visitors now see the day room. Checks: build + lint OK; sheets night/day; real page captured with preferredColorScheme light and dark.
- L12 (2026-11-30, user, verbatim): "Creo que podrías mejorar la animación y el escenario, te delo dejaré que decidas tú cómo queda mucho mejor mostrar mi trabajo con agentes en pixel art dale, como mejor te parezca, analízalo exhaustivamente"
- L13: Analysis: agents were abstract (text on screens), orchestration (spec → parallel agents → review → PR → approval → store) was not visible, whiteboard was decor, ending stopped at "LIVE" with no users. v3 makes agents characters and the workflow the plot. Checks: build + lint OK; night and day sheets across the 22 s loop.
- L14 (2026-11-30): user asked "Y si cambias la escena ? Qué propones ?"; proposed factory (recommended), mission control, RPG party; user answered "Si".
- L15: Factory built and inspected on night/day sheets across all four cycles plus a 5× booth close-up. Fixes during iteration: console hid him (raised seat, lit booth interior), tester bot merged with the booth (moved beside the arch).
