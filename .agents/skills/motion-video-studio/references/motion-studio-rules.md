# Motion Studio Rules — Fintech AI Toolbox edition

Drop this file into any video project folder and reference it as `@motion-studio-rules.md`
in every prompt. Based on AI4Next's `Motion_Studio_Rules.md`, extended with the FTB design
system (visual-identity/DESIGN_SYSTEM_SPEC.md).

## Render contract
- Every film is a pure function of time: `window.seek(t)` paints frame `t` (seconds).
- No CSS transitions/animations, no `setTimeout`, no `requestAnimationFrame` in render mode,
  no state carried between frames. Seeded noise only (mulberry32), never `Math.random`.
- Springs are closed-form damped springs; multi-target = sum of responses. Never integrate per frame.
- Expose `window.__FILM = { duration, fps, width, height }` and set `window.__READY = true`
  after `document.fonts.ready`.
- Render with `node render.mjs scene.html out/film.mp4`; encode H.264 `yuv420p`, CRF 16.
- Never use `will-change` or CSS transform scaling on live text; scale geometry, re-layout text.

## Look (FTB)
- Canvas `#0A1624`; surfaces `#101F2E` / `#142536` / `#172B3B`; separators `#263747`.
- Text `#E8E7DF` (primary), `#8295A8` (secondary), `#697889` (muted).
- Accents: teal `#48B9A7` = primary series / improvement · cyan `#78BFCB` = secondary series ·
  amber `#D9AD68` = baseline / caution · research blue `#7298C9` · negative `#C77E83`.
- One display face, one UI face: Roboto Thin 100 (display, big numbers, chart labels) and
  Roboto Light 300 (body, UI). Tabular numerals for every number.
- Rectangular surfaces, radius 0–7px, no pills, minimal borders (prefer surface contrast).
- Glow = three layers (crisp core, soft bloom, faint ambient) and **only on data marks**.
- Banned defaults: centered title on gradient, everything fading in, corner labels and frame
  borders, glow on UI chrome, generic particle bursts, sci-fi HUDs, bouncy easing, dead time.
- Every 2–4 seconds something new must happen on screen.
- Safe areas: 16:9 keep text ≥ 96px from edges; 9:16 keep captions out of the bottom 20% and top 12%.

## Evidence (FTB)
- Every number on screen comes from `data/*.json` with a `source` field.
- Benchmark shots show baseline, result, delta, unit and a method/sample note.
- Illustrative data is labelled "REFERENCE DATA" or "Illustrative".
- Last frame (or end card) lists sources and the Fintech AI Toolbox signature
  "Research · Engineering · Evidence".

## Sound
- Score and SFX synthesized in code (`templates/audio/lofi_bed.py`, focus lo-fi) unless a track is
  supplied (e.g. YouTube Audio Library). No copyrighted samples.
- Measure the beat grid (librosa) into `beats.json`; place hits and cuts on measured beats.
- Integrated loudness −14 LUFS (ffmpeg `loudnorm` or pyloudnorm), true peak ≤ −1 dBTP.
- Voiceover: EN-US, free local Kokoro (`templates/audio/tts_local.py`, voice `am_michael:0.6,am_puck:0.4`);
  ElevenLabs optional via @elevenlabs-voiceover.md (key only from `$ELEVENLABS_API_KEY`).
- Final mix with `templates/audio/mix.sh` (music ducked under voice, −14 LUFS, −1 dBTP).

## Loop before you show me anything
1. Render one frame per beat (or 2 fps) as a contact sheet and LOOK at it.
2. Score 1–10: hook in first 2s · readability at phone size · motion quality · variety ·
   brand accuracy · sound sync · evidence integrity.
3. Fix the 3 worst problems. Repeat until every score is 8+.
4. Only then do the full render. Report frame count, duration, loudness and scores.
