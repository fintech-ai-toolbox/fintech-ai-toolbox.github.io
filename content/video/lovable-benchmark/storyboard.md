# Storyboard — lovable-benchmark

Total **28.40s** · 1920×1080 @ 30 fps · transition `fade` 0.8s · voice `am_liam:0.50,am_puck:0.35,am_echo:0.15` ×1.12

| Section | Film time | Beat | Narration (EN-US) | On screen |
|---|---|---|---|---|
| **pain** (pain) | 0.00–10.00s | — | — | eyebrow + headline: “Silent drift at scale.” |
| | 0.70s | 0 | AI code ships super fast, | headline lands |
| | 2.34s | 1 | but we scanned Lovable's OJ repo and hit three hundred sixty bugs, | metric counts up + drift chart draws |
| | 6.66s | 2 | plus doc drift in MCP. | point: 266 await-in-loop & 62 float-promise findings |
| | 9.20s | ↘ | — | `fade` 0.8s into next section |
| **solution** (solution) | 9.20–19.20s | — | — | eyebrow + headline: “Deterministic evidence.” |
| | 9.90s | 0 | So here's the play: | headline lands |
| | 11.05s | 1 | OJ shares Riffty's Rust engine, | step 1: OJ: Safe auto-fix |
| | 12.92s | 2 | MCP checks contracts, | step 2: MCP: Contract tests |
| | 14.18s | 3 | and Wide-event logs the proof. | step 3: Wide-event: Proof |
| | 18.40s | ↘ | — | `smoothleft` 0.8s into next section |
| **result** (result) | 18.40–28.40s | — | — | eyebrow + headline: “Zero regressions. Sub-2s.” |
| | 19.10s | 0 | Check these numbers: | headline lands |
| | 20.11s | 1 | fifty-eight milliseconds warm, | metric: Warm fix pass latency (342 files, ms) |
| | 21.63s | 2 | three hundred thirty-eight tests passed, | metric: Non-cargo unit tests passing after --fix |
| | 23.66s | 3 | and zero regressions. | takeaway + method + source |

Approve this table before rendering (`film.py <spec>` without `--plan`).
