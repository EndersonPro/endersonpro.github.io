# Vendored agent skills

Verbatim, pinned copies of third-party skills. Canonical location is `.agents/skills/<name>/` (read by Codex and other agents). Claude Code reads them through per-skill relative symlinks in `.claude/skills/` (`ln -s ../../.agents/skills/<name> .claude/skills/<name>`).

Copied unmodified from the product-sites repo on 2026-12-06 (the upstream commits below are those pinned there). Files were fetched with `gh api` at the exact commit SHA listed below, never with an installer (`npx skills add`) and never executed. Skills are instructions, not code: nothing in this directory is run by the repo's tooling.

## Local modifications

None. Every file is byte-identical to upstream, with these additions only:

- `LICENSE` was copied from the upstream repo root into each skill directory that did not ship its own license file (`frontend-design` already ships `LICENSE.txt`).
- `web-design-guidelines` is assembled from two upstream repos (see its row): `SKILL.md` and `references/command.md` come from `vercel-labs/agent-skills` (the wrapper already points to the bundled local copy and instructs "Do not fetch rules from the network", so no runtime fetch needed to be replaced); `LICENSE` comes from `vercel-labs/web-interface-guidelines`. `references/command.md` was verified to be byte-identical to `web-interface-guidelines/command.md` at `434b7f91364665f2f733b310ec54809bf8f37937` (SHA-256 `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234`, the value pinned inside the wrapper).
- Not vendored: `evals/` was fetched for `schema` and kept (it is data, not code). `install.sh`, `README.md` and `AGENTS.md` of `web-interface-guidelines` were NOT vendored.

## Inventory

| name | upstream repo | path | commit SHA | license | sha256(SKILL.md) | local modifications |
|---|---|---|---|---|---|---|
| frontend-design | anthropics/skills | skills/frontend-design | c82f95bc9d46711013adb11f692bcd915f559ce0 | Apache-2.0 (LICENSE.txt) | d91970639e9f5c37682ac7ab60094d35f1c7c1f38d731bd56396563aee10c1d3 | none |
| web-design-guidelines | vercel-labs/agent-skills (SKILL.md, references/command.md); vercel-labs/web-interface-guidelines (LICENSE, provenance of command.md) | skills/web-design-guidelines; command.md | 5a37a6329fbad3666c3207392a6a7c0110e92efb; 434b7f91364665f2f733b310ec54809bf8f37937 | MIT | 360b1240acfffa95e76373db9f837a1f28aba8f6d4c361e3d588be0eaefaa070 | LICENSE added from rules repo (agent-skills repo has no LICENSE file; its README states MIT) |
| chrome-devtools | ChromeDevTools/chrome-devtools-mcp | skills/chrome-devtools | 73a2583e5c78860e73e3ec23f30a75463643a307 (tag chrome-devtools-mcp-v1.15.0) | Apache-2.0 | 76a8190930095c7f6fda65f88779384070934e37a2261c5186b145b7611c5af2 | LICENSE added from repo root |
| a11y-debugging | ChromeDevTools/chrome-devtools-mcp | skills/a11y-debugging | 73a2583e5c78860e73e3ec23f30a75463643a307 | Apache-2.0 | e6e1620e4c1d54bef04c3de1bdabb327602b62b7b3db703557865eac84b871b1 | LICENSE added from repo root |
| debug-optimize-lcp | ChromeDevTools/chrome-devtools-mcp | skills/debug-optimize-lcp | 73a2583e5c78860e73e3ec23f30a75463643a307 | Apache-2.0 | d6486b728d7c891ed67280d05880dc396499242b02f3041d9e62c8e83c1ba5f3 | LICENSE added from repo root |
| seo | addyosmani/web-quality-skills | skills/seo | afa8da942115f2961fdbfa80807ea0b232ff6c00 | MIT | 57cd16566c2c706186b643644dec2884da89c42f296843364c65a40a4d566ae6 | LICENSE added from repo root |
| accessibility | addyosmani/web-quality-skills | skills/accessibility | afa8da942115f2961fdbfa80807ea0b232ff6c00 | MIT | 267fb2a0707d6142f2871f22688203a42ba21291a2aa200fb740936e41362b5d | LICENSE added from repo root |
| core-web-vitals | addyosmani/web-quality-skills | skills/core-web-vitals | afa8da942115f2961fdbfa80807ea0b232ff6c00 | MIT | 731aa78c0347e8b3e191b75962175bee058ce73817278e610ac0fe546e685914 | LICENSE added from repo root |
| web-quality-audit | addyosmani/web-quality-skills | skills/web-quality-audit | afa8da942115f2961fdbfa80807ea0b232ff6c00 | MIT | 1903cfb4dcba987d50dc7a51f6c19ec43830ff924c2c8f78979d8775fbe20f91 | LICENSE added from repo root; `scripts/analyze.sh` NOT vendored (checklist item 5: no executable scripts) |
| schema | coreyhaines31/marketingskills | skills/schema | 7f27586ad939437a79600c5643278073cdbc089d | MIT | 673fa46bad2f2d4649955c473b11778bd2d258317662df670b31414e28725a84 | LICENSE added from repo root |
| impeccable | pbakaus/impeccable | .agents/skills/impeccable | 2c8eadfe116fd49e53ac8bc7e0b90495758335e5 (engine 0.1.35) | Apache-2.0 | 7c06f7835f0aecb31f5a76e80d33db2703679c44e4a93fdf3af6d180f2b7465a | LICENSE added from repo root; **exception to checklist items 5 and 7** (see below) |

## Known gaps and caveats

- `core-web-vitals` and `web-quality-audit` were vendored later (2026-12-06, same SHA as `seo`) so the links from `seo` and `accessibility` resolve. They in turn link to `performance`, `best-practices` and `performance/references/*` (not vendored: dangling, the skills work without them), and `web-quality-audit` mentions `scripts/analyze.sh`, which is deliberately absent. Use `pnpm seo:check` and `pnpm lhci` instead.
- `chrome-devtools` shows an example MCP config with `chrome-devtools-mcp@latest`. This repo has no browser MCP config; pin an exact version if you add one. The vendored text is left untouched.
- `web-design-guidelines` contains an "Updating the Guidelines" section with a `curl ... -o` command. It is documentation for a human bump of the pin; agents must not run it.
- `frontend-design` encourages "bold aesthetic risk"; the site's own design tokens win (see AGENTS.md and DESIGN.md).

## Exception: impeccable ships an executable engine (owner decision, 2026-12-06)

`impeccable` is the one skill that runs code. Its `scripts/impeccable` launcher (POSIX sh) and `scripts/*.js` helpers drive a self-contained engine binary. Vendored by explicit owner choice ("Vendorizar con binario") so its `context`, `detect`, `critique-storage` and `live-server` verbs work. Reviewed controls:

- The launcher downloads the engine only from `https://github.com/pbakaus/impeccable/releases/download` (override `IMPECCABLE_DOWNLOAD_BASE`) and verifies it against the SHA-256 pinned in the vendored `scripts/engine-checksums.txt`, never against anything published beside the binary.
- The binary is cached outside the repo in `~/.impeccable/` (or `IMPECCABLE_HOME`); a sibling `scripts/bin/` is git-ignored and must never be committed.
- No hooks are installed: the `hooks on` verb is not run in this repo, so nothing executes automatically on edits.
- Fetched with `git clone --depth 1` at the commit in the inventory; the copy is byte-identical to upstream `.agents/skills/impeccable` plus `LICENSE`.
- On every bump: read the launcher diff and `engine-checksums.txt`, and run the engine once in a scratch shell before use.

## Security review checklist (applied to every file before vendoring)

1. Fetched at an exact full commit SHA; no branch refs; no installer CLI.
2. Frontmatter `name` equals the directory name.
3. No `allowed-tools` pre-approvals, no `hooks`.
4. No shell-injection constructs (`` !`cmd` ``), no `curl|sh` / `wget|sh`, no `eval`, no `base64 -d`, no `bash -c`.
5. No executable scripts or binaries shipped inside the skill (prose and reference markdown, plus one JSON `evals` file).
6. No invisible or bidi Unicode (zero-width, RLO/LRO, BOM, tag characters).
7. No auto-downloaded or auto-executed code; every `npx`/`npm`/`curl` mention is documentation only.
8. Any runtime network access is limited to documentation retrieval and is stated by the skill.
9. License present and compatible (MIT / Apache-2.0); LICENSE file included.
10. A human reads the full diff on every bump.

## How to update

1. Pick the new upstream commit SHA (never a branch). Read the upstream changelog or log for the skill path.
2. Re-fetch into an empty scratch directory outside the repo, for example `gh api "repos/<owner>/<repo>/contents/<path>?ref=<sha>"` per file (raw accept header) or `gh api repos/<owner>/<repo>/git/trees/<sha>?recursive=1` to enumerate files.
3. Diff against the vendored copy (`diff -ru <scratch>/<name> .agents/skills/<name>`) and review every changed line against the checklist above. Re-check `LICENSE`.
4. Copy over, then re-hash: `sha256sum .agents/skills/<name>/SKILL.md`.
5. Update the SHA, hash and modification columns in the table above. For `web-design-guidelines`, also update the pinned Source URL and SHA-256 inside its `SKILL.md` (Vercel does this upstream) and confirm `references/command.md` equals the upstream rules file.
6. Create or fix the matching relative symlink in `.claude/skills/` and check it resolves (`ls -L .claude/skills/<name>/SKILL.md`).
7. Commit the bump on its own, with the upstream SHA in the message.

Verify: `sha256sum .agents/skills/*/SKILL.md` must match the `sha256(SKILL.md)` column (custom skills are not in the table). Biome ignores `.agents/skills` and `.claude/skills` (see `biome.json`) so formatters never rewrite vendored files.

Hash of a whole skill directory, for diffing: `(cd .agents/skills/<name> && find . -type f ! -name VENDORED.md | sort | xargs sha256sum)`.

## Project-owned skills

Adapted from product-sites for this single-site repo (pnpm, GitHub Pages, ES `/` + EN `/en/`). Not vendored: they are not covered by the hash/SHA rules above. Each starts with a provenance line pointing at product-sites @ be352828 and carries only `name` and `description` frontmatter (no `allowed-tools`, no hooks, no shell injection). They defer to the vendored skills and to `AGENTS.md` instead of repeating them.

| name | adapted from (product-sites `.agents/skills/`) | notes |
|---|---|---|
| technical-seo-audit | technical-seo-audit | pnpm commands, `pnpm preview`, no `_headers` checks |
| web-design-review | web-design-review | single site, GitHub Pages semantics, tokens in `src/styles/global.css` |
| lighthouse-audit | lighthouse-audit | `scripts/lighthouse.cjs`, `lighthouserc.*.cjs`, `.lighthouseci/<preset>/`, `LHCI_DIST_DIR` |
| astro-personal-site | astro-landing-page | renamed; how to add or change a page of this site |

Not copied from product-sites (monorepo or Cloudflare specific): turborepo, new-product-generator, wrangler, frameworks-on-cloudflare, cloudflare-deployment.
