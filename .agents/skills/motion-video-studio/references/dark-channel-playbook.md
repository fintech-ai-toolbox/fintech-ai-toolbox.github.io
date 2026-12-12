# Dark-channel playbook (faceless content)

"Canal dark" = a channel with no on-camera presenter: narration (human or synthetic) over
motion graphics, charts and diagrams. Code-generated motion graphics fit this model well
because every episode reuses the same visual system.

## 1. Positioning for Fintech AI Toolbox
- Series idea: **"Benchmarks in 60 seconds"** — one engineering experiment per episode
  (cost, latency, accuracy, precision drift, reconciliation throughput), our own data.
- Secondary series: **"The math behind fintech AI"** (Manim): decimal precision, p95/p99, ECDF,
  drawdown, calibration, confidence intervals.
- Same opening grammar (eyebrow + Thin headline), same palette, same end card → recognizable brand.

## 2. Episode pipeline
| Stage | Output | Tool |
|---|---|---|
| Idea backlog | `content/video/backlog.md` | Claude (P7 / topic ideation) |
| Research + data | `data/<slug>.json` with sources | Claude + your experiments |
| Script (hook ≤ 2 s) | `docs/script.md` | Claude, human edit |
| Shot list / beat table | `docs/shotlist.md` | Claude, **human approval** |
| Voice (EN-US) | `audio/narration.wav` + `cues.json` | Kokoro local (free) — ElevenLabs optional |
| Music | `audio/music.wav` + `beats.json` | `lofi_bed.py` (optionally `--like` a YouTube Audio Library track) |
| Visuals | `scene.html` / `scenes/*.py` | seek(t) harness / Manim / Remotion |
| Review | contact sheet + scores ≥ 8 | rules file loop |
| Mix + render | `out/<slug>.mp4` (16:9) + `out/<slug>-vertical.mp4` (9:16) | FFmpeg |
| Publish | title, description w/ sources, chapters, disclosure | YouTube Studio / LinkedIn / X |

Format targets: Shorts/Reels 9:16, 30–60 s, captions burned in; long-form 16:9, 4–10 min built
from 15–30 s scenes (never one shot).

## 3. Retention mechanics that come from the tutorials
- Hook in the first 2 s (scored item #1).
- Something new every 2–4 s; one idea per beat.
- Narration explains a feature at the exact moment it appears.
- Sound design on measured beats makes it feel premium.
- Context early (the obesity v1→v2 lesson: add the title so viewers know what they see).

## 4. Policy and integrity guardrails (verify current rules before publishing)
- **Originality:** platforms demonetize mass-produced, repetitive or low-effort AI content. Every
  episode must carry original analysis or our own benchmark data, not a recap of others' work.
- **Disclosure:** YouTube requires disclosing realistic altered/synthetic content; label
  AI voice when relevant and keep data illustrations clearly marked as illustrative.
- **Voices:** only licensed library voices or your own clone; never imitate a real person.
- **Music/SFX:** synthesized in code or properly licensed. No copyrighted samples.
- **Reference styles:** copy grammar, never logos, characters or footage from the reference.
- **Financial content:** no investment advice; state methodology and limitations; cite sources on screen and in the description.
