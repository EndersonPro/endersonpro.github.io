# Lighthouse CI summary (after)

Build snapshot: `.astro/lhci-dist` (LHCI_DIST_DIR). 8 pages x 5 runs per preset (40 runs each).
Commands: `pnpm lhci:mobile` (exit 0), `pnpm lhci:desktop` (exit 0).
Assertion output: both runs printed no assertion failures or warnings (lhci prints only the
"Checking assertions against 8 URL(s), 40 total run(s)" / "All results processed!" lines, no
`✗` or `⚠` entries).

Budgets: perf >= 0.95 (median-run); a11y/BP/SEO = 1 (pessimistic); LCP <= 2500 ms, TBT <= 200 ms,
CLS <= 0.1 (median); warn JS <= 30 KB, CSS <= 20 KB, fonts <= 60 KB.

Table values below are from the representative run of each URL (manifest `isRepresentativeRun`).

## Mobile

| URL | Perf | A11y | BP | SEO | LCP ms | TBT ms | CLS | FCP ms | Total bytes | Script B (req) | CSS B (req) | Font B (req) | 3rd-party req |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| /index.html | 100 | 100 | 100 | 100 | 755.7 | 0 | 0.028 | 755.7 | 303112 | 14561 (1) | 9526 (1) | 53138 (2) | 0 |
| /about/ | 100 | 100 | 100 | 100 | 752.2 | 0 | 0 | 752.2 | 77031 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /en/ | 100 | 100 | 100 | 100 | 752.0 | 25 | 0 | 752.0 | 297167 | 14561 (1) | 9526 (1) | 53138 (2) | 0 |
| /en/about/ | 100 | 100 | 100 | 100 | 751.9 | 0 | 0 | 751.9 | 76926 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /en/projects/ | 100 | 100 | 100 | 100 | 753.3 | 0 | 0 | 753.3 | 69151 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /en/reins/ | 100 | 100 | 100 | 100 | 902.9 | 9 | 0 | 902.9 | 86109 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /projects/ | 100 | 100 | 100 | 100 | 752.5 | 0 | 0 | 752.5 | 69247 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /reins/ | 100 | 100 | 100 | 100 | 902.3 | 0 | 0 | 902.3 | 86849 | 0 (0) | 9526 (1) | 53138 (2) | 0 |

## Desktop

| URL | Perf | A11y | BP | SEO | LCP ms | TBT ms | CLS | FCP ms | Total bytes | Script B (req) | CSS B (req) | Font B (req) | 3rd-party req |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| /index.html | 100 | 100 | 100 | 100 | 207.3 | 0 | 0.009 | 207.3 | 303112 | 14561 (1) | 9526 (1) | 53138 (2) | 0 |
| /about/ | 100 | 100 | 100 | 100 | 201.9 | 0 | 0 | 201.9 | 77031 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /en/ | 100 | 100 | 100 | 100 | 203.5 | 0 | 0.009 | 203.5 | 300522 | 14561 (1) | 9526 (1) | 53138 (2) | 0 |
| /en/about/ | 100 | 100 | 100 | 100 | 202.0 | 0 | 0 | 202.0 | 76926 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /en/projects/ | 100 | 100 | 100 | 100 | 202.4 | 0 | 0 | 202.4 | 69151 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /en/reins/ | 100 | 100 | 100 | 100 | 243.0 | 0 | 0 | 243.0 | 86109 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /projects/ | 100 | 100 | 100 | 100 | 202.5 | 0 | 0 | 202.5 | 69247 | 0 (0) | 9526 (1) | 53138 (2) | 0 |
| /reins/ | 100 | 100 | 100 | 100 | 242.9 | 0 | 0 | 242.9 | 86849 | 0 (0) | 9526 (1) | 53138 (2) | 0 |

Bytes are transfer sizes from `resource-summary`. Script/CSS/font columns: transfer bytes (request count).

## Failures

None. All category assertions, LCP/TBT/CLS assertions, and resource-size warnings passed in both presets.
