# Storyboard — lovable-benchmark

Total **44.40s** · 1920×1080 @ 30 fps · transition `fade` 0.8s · voice `am_liam:0.50,am_puck:0.35,am_echo:0.15` ×1.12

| Section | Film time | Beat | Narration (EN-US) | On screen |
|---|---|---|---|---|
| **pain** (pain) | 0.00–16.00s | — | — | eyebrow + headline: “We tested Riffty on Lovable.” |
| | 0.70s | 0 | AI writes code fast, but speed without discipline is just faster technical debt. | headline lands |
| | 5.29s | 1 | So we ran Riffty on Lovable's public repos: | metric counts up + drift chart draws |
| | 7.76s | 2 | over two thousand files scanned in under two seconds, three hundred sixty real bugs, and doc drift in MCP. | point: Scanned 2,234 files in 1.84s with zero Node.js |
| | 15.20s | ↘ | — | `fade` 0.8s into next section |
| **solution** (solution) | 15.20–33.20s | — | — | eyebrow + headline: “Scan. Fix. Prove it twice.” |
| | 15.90s | 0 | Why this approach? Because guessing is expensive. | headline lands |
| | 18.57s | 1 | First, sixteen byte-exact Rust fixes — no LLM guesswork. | step 1: 1. Safe AST auto-fix |
| | 21.63s | 2 | Second, re-run all three hundred thirty-eight tests, because a fix without green tests is just a rumor. | step 2: 2. Re-run 338 tests |
| | 27.24s | 3 | Third, a second pass to prove convergence, plus MCP contract checks. | step 3: 3. 2nd pass + MCP audit |
| | 32.40s | ↘ | — | `smoothleft` 0.8s into next section |
| **result** (result) | 32.40–44.40s | — | — | eyebrow + headline: “16 fixes. Zero regressions.” |
| | 33.10s | 0 | And the proof? | headline lands |
| | 33.82s | 1 | All three hundred thirty-eight tests stayed green. | metric: OJ unit tests passing after --fix |
| | 36.41s | 2 | And the second pass finished in fifty-eight milliseconds with zero extra edits — three times faster, and provably stable. | metric: 2nd-pass idempotency check (warm, 0 edits) |

Approve this table before rendering (`film.py <spec>` without `--plan`).
