# Storyboard — lovable-benchmark

Total **38.40s** · 1920×1080 @ 30 fps · transition `fade` 0.8s · voice `am_liam:0.50,am_puck:0.35,am_echo:0.15` ×1.12

| Section | Film time | Beat | Narration (EN-US) | On screen |
|---|---|---|---|---|
| **pain** (pain) | 0.00–14.00s | — | — | eyebrow + headline: “We tested Riffty on Lovable.” |
| | 0.70s | 0 | We ran Riffty's Rust analyzer on Lovable's public repos. | headline lands |
| | 4.08s | 1 | In under two seconds, it scanned over two thousand files in OJ, | metric counts up + drift chart draws |
| | 7.89s | 2 | found three hundred sixty real bugs, and caught doc drift in MCP. | point: Scanned 2,234 files in 1.84s with zero Node.js |
| | 13.20s | ↘ | — | `fade` 0.8s into next section |
| **solution** (solution) | 13.20–26.20s | — | — | eyebrow + headline: “Scan. Auto-fix. Verify.” |
| | 13.90s | 0 | Here's what we actually did: | headline lands |
| | 15.57s | 1 | we applied sixteen safe auto-fixes to Lovable's OJ code, | step 1: 1. Auto-fixed OJ |
| | 18.90s | 2 | re-ran their unit test suite to check for regressions, | step 2: 2. Re-ran tests |
| | 22.11s | 3 | and audited MCP and wide-event. | step 3: 3. Audited MCP & logs |
| | 25.40s | ↘ | — | `smoothleft` 0.8s into next section |
| **result** (result) | 25.40–38.40s | — | — | eyebrow + headline: “16 fixes. Zero regressions.” |
| | 26.10s | 0 | The result? | headline lands |
| | 26.70s | 1 | All three hundred thirty-eight unit tests passed with zero regressions, | metric: OJ unit tests passing after --fix |
| | 30.54s | 2 | and the warm re-check dropped to fifty-eight milliseconds. | metric: Warm re-check time (342 files) |
| | 33.68s | 3 | Automated fixes, verified by tests. | takeaway + method + source |

Approve this table before rendering (`film.py <spec>` without `--plan`).
