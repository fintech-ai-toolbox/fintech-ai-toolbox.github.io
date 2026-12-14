# Storyboard — lovable-benchmark

Total **46.40s** · 1920×1080 @ 30 fps · transition `fade` 0.8s · voice `am_liam:0.50,am_puck:0.35,am_echo:0.15` ×1.12

| Section | Film time | Beat | Narration (EN-US) | On screen |
|---|---|---|---|---|
| **pain** (pain) | 0.00–16.00s | — | — | eyebrow + headline: “We tested Riffty on Lovable.” |
| | 0.70s | 0 | AI writes code fast, but speed without discipline just creates expensive surprises. | headline lands |
| | 5.32s | 1 | So we audited Lovable's public repositories with Riffty: | metric counts up + drift chart draws |
| | 8.43s | 2 | over two thousand files checked in under two seconds, uncovering three hundred sixty real issues. | point: Audited 2,234 files in under 2 seconds |
| | 15.20s | ↘ | — | `fade` 0.8s into next section |
| **solution** (solution) | 15.20–33.20s | — | — | eyebrow + headline: “Fix safely. Prove it twice.” |
| | 15.90s | 0 | Why this approach? Because guessing in production is expensive. | headline lands |
| | 19.19s | 1 | First, deterministic automated fixes — no AI guesswork. | step 1: 1. Automated code fixes |
| | 22.05s | 2 | Second, re-run all three hundred thirty-eight tests, because a fix without green tests is just a rumor. | step 2: 2. Full test suite run |
| | 27.42s | 3 | Third, repeat the check to prove stability and verify the docs. | step 3: 3. Repeat & doc checks |
| | 32.40s | ↘ | — | `smoothleft` 0.8s into next section |
| **result** (result) | 32.40–46.40s | — | — | eyebrow + headline: “16 fixes. Zero regressions.” |
| | 33.10s | 0 | And the result? | headline lands |
| | 33.90s | 1 | All three hundred thirty-eight tests stayed green, and repeat verification dropped to fifty-eight milliseconds. | metric: Existing tests passing after automated fixes |
| | 39.79s | 2 | Zero regressions — full technical details are in the report. | metric: Repeat verification time (0 extra edits) |

Approve this table before rendering (`film.py <spec>` without `--plan`).
