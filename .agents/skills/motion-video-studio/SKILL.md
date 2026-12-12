---
name: motion-video-studio
description: >-
  Produce professional, code-generated motion graphics and data videos (benchmark films,
  animated charts, product walkthroughs, faceless "dark channel" explainers, 3Blue1Brown-style
  math animations) for Fintech AI Toolbox using Claude Opus + a deterministic render harness
  (HTML/SVG + window.seek(t) + Playwright + FFmpeg, Remotion, or Manim), synthesized or ElevenLabs
  audio, and a mandatory self-review loop. Activate when the user asks to create a video, animation,
  motion graphic, animated chart, benchmark film, teaser, reel/short, explainer or dark-channel content.
---

# Motion Video Studio (Fintech AI Toolbox)

Distilled from three reference tutorials (Science Based AI, AI4Next, Tiltwave Studios — see
[references/source-research.md](references/source-research.md)) and adapted to the
Fintech AI Toolbox visual identity ([visual-identity/DESIGN_SYSTEM_SPEC.md](../../../visual-identity/DESIGN_SYSTEM_SPEC.md)).

## 0. Core principle

> "The prompt is maybe 10% of the result. The other 90% is the harness: the tools, instructions,
> feedback, and process around the model." — AI4Next

A professional result comes from: (1) a style reference, (2) real data and real assets,
(3) a written shot/beat plan approved before code, (4) a deterministic renderer, (5) a
self-review loop with scores, (6) sound placed on a measured beat grid, (7) a human taste check.

## 1. The workflow (always follow in order)

| # | Step | Output artifact | Gate |
|---|---|---|---|
| 1 | **Style** — pick a reference (video clip, image, site). Extract frames every 0.5s and write a style guide. | `docs/style_guide.md`, `refs/frames/` | — |
| 2 | **Topic + data** — choose the story; research and cite real numbers (benchmarks, papers, official stats). | `data/*.json` with sources | Every number has a source |
| 3 | **Script + shot list / beat table** — what would a narrator say; what is on screen per beat. | `docs/shotlist.md` (or beat table) | **Human OK before any code** |
| 4 | **Build** — deterministic scene (`window.seek(t)`), FTB tokens, real assets. | `scene.html` / Remotion comp / Manim `scene.py` | Lint + frame renders |
| 5 | **Self-review loop** — contact sheet, score 1–10 on 6 axes, fix the 3 worst, repeat until all ≥ 8. | `review/contact.png`, `review/scores.md` | All scores ≥ 8 |
| 6 | **Sound** — free pipeline by default: Kokoro EN-US narration (`am_michael:0.6,am_puck:0.4`) + procedural focus lo-fi bed, ducked, −14 LUFS ([free-audio-pipeline.md](references/free-audio-pipeline.md)). ElevenLabs optional. | `audio/narration.wav` + `cues.json`, `audio/music.wav` + `beats.json` | Sync verified |
| 7 | **Render + mux** — full render, H.264 yuv420p CRF 16, mux audio. | `out/<slug>.mp4` | Frame count + loudness checked |
| 8 | **Iterate with human feedback** — e.g. "viewer lacks context → add title as camera pulls out". | `out/<slug>-v2.mp4` | Human approval |

Build long pieces **scene by scene**, never one giant one-shot. Use the section tool for this:
**`templates/film.py`** turns a `film.json` (Pain → Solution → Result, ~10 s each) into narration,
a storyboard to approve, rendered sections, smooth cross-fades, one music bed and the final mix
([references/section-films.md](references/section-films.md)).

## 2. Choosing the render path

| Need | Path | Why |
|---|---|---|
| Benchmark films, animated charts, product/UI walkthroughs, teasers | **Single HTML + SVG/canvas + `window.seek(t)` → Playwright frames → FFmpeg** ([templates/](templates/)) | Fastest, fully deterministic, matches our SVG chart stack; what Opus picks naturally |
| Reusing the FTB React component library in video (spec §7.4) | **Remotion** (`npx create-video@latest`, `npx skills add remotion-dev/skills`) | Same React components, frame-driven `useCurrentFrame()` |
| Equations, proofs, algorithms, statistics intuition (3Blue1Brown style) | **Manim Community** ([templates/benchmark_scene.py](templates/benchmark_scene.py)) | Pixel-precise math typesetting |
| Editing existing screen recordings / footage | FFmpeg cut + captions + B-roll | Model edits, does not generate |

Name the framework explicitly in the prompt — otherwise Opus tends to write everything from scratch.

## 3. Non-negotiable render contract

See [references/motion-studio-rules.md](references/motion-studio-rules.md) (FTB edition). Summary:

- Every film is a **pure function of time**: `window.seek(t)` paints frame `t`.
- No CSS transitions, `setTimeout`, `requestAnimationFrame` in render mode, no state carried between frames.
- Randomness only via seeded PRNG (mulberry32). Never `Math.random`.
- Springs are **analytic** (closed form), never integrated frame-by-frame.
- Wait for `document.fonts.ready` (Roboto 100/300/400) before the first frame.
- Encode H.264 `yuv420p`, CRF 16. Audio −14 LUFS.

## 4. Fintech AI Toolbox look (overrides generic motion rules)

- Background `#0A1624`; surfaces `#101F2E`/`#142536`; text `#E8E7DF`/`#8295A8`/`#697889`.
- Data accents: teal `#48B9A7` (primary series / improvement), cyan `#78BFCB`, amber `#D9AD68`
  (baseline / caution), research blue `#7298C9`, negative `#C77E83`.
- Roboto Thin 100 for titles and big numbers, Light 300 for body; tabular numerals.
- Rectangular geometry, radius ≤ 7px, no pills.
- **Glow only on data cores** (chart lines, bar tips) using the three-layer model (core / bloom / ambient).
  **Never glow on UI chrome.**
- Banned: centered title on gradient, everything fading in, generic particle bursts, HUD clichés,
  bouncy easing, exaggerated 3D, dead time. Something new every 2–4 s.
- Every benchmark film shows: **baseline, result, delta, unit, sample size/method note, source**.
  Illustrative data must be labelled `REFERENCE DATA` / "illustrative".

## 5. Self-review scoring (step 5)

Render one frame per beat (or 2 fps) into a contact sheet ([templates/contact-sheet.sh](templates/contact-sheet.sh)),
**look at it**, then score 1–10:

1. Hook in the first 2 s
2. Readability at phone size
3. Motion quality (easing, continuity, no jank)
4. Variety (something new every 2–4 s)
5. Brand accuracy (FTB tokens, typography, no banned defaults)
6. Sound sync (hits on measured beats)
7. *(FTB addition)* Evidence integrity — numbers match `data/*.json`, units and sources visible

Fix the three worst problems, repeat until every score ≥ 8, **then** full render.
The model cannot judge its own taste reliably — always end with a human review.

## 6. Prompting rules that matter

- Messy, natural prompts are fine; what matters is **reference + topic + format + "ask questions if needed"**.
- Always add: *"Ask me clarifying questions before starting"* and *"Show me the shot list / beat table and wait for my OK before writing code"* — renders take 10–30 min; don't waste them.
- Effort: **high** (medium acceptable). xhigh/max burn credits without clear gain.
- For precise control use the 5-section XML prompt: `<inputs> <direction> <structure> <build> <gotchas>`
  ([references/prompt-library.md](references/prompt-library.md)).
- For real products: *"Visit the site with Playwright, use real logo/colors/fonts/screenshots, save to /assets and list them before animating. Never redraw the UI from imagination."*
- Reference videos: take the **grammar** (palette, type, shot lengths, transitions, camera, how text enters/exits), **never** the content, logos or characters.

## 7. What it is good / bad at (Science Based AI, Oct 2026)

Good: motion graphics, charts and data, explainers, UI/product animation, simple illustrated scenes.
Bad: real footage, detailed character acting, long pieces in one shot, heavy 3D/particles, judging its own taste.

## 8. Files in this skill

- [references/source-research.md](references/source-research.md) — full extraction of claims, tips and prompts from the 3 videos
- [references/motion-studio-rules.md](references/motion-studio-rules.md) — render/look/sound/review contract (FTB edition)
- [references/prompt-library.md](references/prompt-library.md) — copy-paste prompts (benchmark film, reference-style, XML, Manim, dark channel)
- [references/section-films.md](references/section-films.md) — **section tool** (film.py): Pain → Solution → Result, 10 s sections, smooth transitions, final assembly
- [references/free-audio-pipeline.md](references/free-audio-pipeline.md) — **default** free audio: Kokoro voice, focus lo-fi generator, YouTube Audio Library as reference, mix
- [references/elevenlabs-voiceover.md](references/elevenlabs-voiceover.md) — optional paid voiceover procedure
- [references/dark-channel-playbook.md](references/dark-channel-playbook.md) — faceless channel production + policy guardrails
- [references/tools-and-references.md](references/tools-and-references.md) — tools, libraries, style references
- [templates/](templates/) — working deterministic scene, Playwright renderer, contact sheet, Manim scene
- [templates/audio/](templates/audio/) — `tts_local.py` (Kokoro), `lofi_bed.py` (focus music, `--like` reference), `mix.sh` (ducking + loudness + mux)

## 9. Content language and voice

Video content is **American English**. Narrator: young male, confident (Kokoro blend
`am_michael:0.6,am_puck:0.4`, speed ~1.05). Write numbers as spoken words in the script; the
on-screen text keeps numerals. Scene timing is keyed to `cues.json`.
