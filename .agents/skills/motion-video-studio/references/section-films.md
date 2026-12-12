# Section-based films — Pain → Solution → Result

Tool: [`templates/film.py`](../templates/film.py) (ftb-film). Build a video from ~10 s sections,
join them with smooth transitions, one continuous music bed and per-section narration.

## Story structure (default)

| # | Role | Goal | On screen (built-in layout) | Narration pattern |
|---|---|---|---|---|
| 1 | **pain** | Make the viewer feel the problem in ≤ 2 s | Headline + one shocking metric counting up + rising drift chart (red) + 1–2 consequence points | Hook question → the fact → the consequence |
| 2 | **solution** | Show the approach as a clear flow | Headline + 2–4 steps appearing on cue, connected by a glowing flow line (cyan) | "The fix?" → one cue per step |
| 3 | **result** | Prove it with evidence | Baseline-vs-result bars with deltas (teal) + takeaway + method + source | "The result?" → one cue per metric → payoff |

Shared chrome (brand mark, chapter rail `01 THE PROBLEM · 02 THE APPROACH · 03 THE RESULT`, footer)
is identical in every section and the rail fills progressively, so the film reads as one piece.
More sections (e.g. a second solution or a CTA) are allowed; keep the order pain → solution → result.

## How smoothness is guaranteed

1. **Overlapping cross-fades** — ffmpeg `xfade` (default `fade` 0.8 s; per-section override with
   `smoothleft`, `smoothup`, `dissolve`, `fadeblack`, …). Only transitions from a curated smooth set are accepted.
2. **Same background + same chrome** in every section → only content dissolves, nothing "jumps".
3. **Exit → enter choreography** — the outgoing section lifts and fades its content out before the
   fade midpoint; the incoming section starts its headline only after the midpoint. During the
   cross-fade only the shared chrome is visible on both sides, so text never overlaps.
   Narration never runs across a transition (`tail` guard).
4. **One continuous music bed** for the whole film (no per-section music cuts), ducked under voice.
5. **Narration drives timing** — each cue reveals its element; section length is checked against speech.

## Timing math

For section *i* with length Lᵢ and outgoing transition dᵢ:

- narration starts at `startᵢ + lead` (default 0.7 s)
- required length `lead + speech + tail + d_out` (tail default 0.9 s)
- `strict: true` → fail with a word budget if narration doesn't fit (keeps sections at 10 s);
  `strict: false` → section is extended automatically
- total = Σ Lᵢ − Σ dᵢ  (3 × 10 s with 0.8 s transitions = 28.4 s)

**Word budget:** at speed 1.05 the Kokoro voice speaks ≈ 2.7 words/s → a 10 s section holds
≈ 18–20 words. Short, punchy lines ("Seven times faster.") also make better beats.

## Workflow

```bash
cd .agents/skills/motion-video-studio/templates
./setup.sh                                                     # once
cp -r films/precision-drift films/<slug> && $EDITOR films/<slug>/film.json
audio/.venv/bin/python film.py films/<slug>/film.json --plan   # narration + storyboard.md
#   → review build/storyboard.md (beat table) — approve before rendering
audio/.venv/bin/python film.py films/<slug>/film.json --review # render + join + mix + contact sheet
audio/.venv/bin/python film.py films/<slug>/film.json --only result   # iterate on one section
```

Outputs in `films/<slug>/build/` (git-ignored): `storyboard.md`, `timeline.json`,
`sections/<id>.{html,mp4,wav,cues.json}`, `video.mp4`, `narration.wav`, `music.wav`,
`<slug>.mp4`, `<slug>-contact.png`. Unchanged sections are cached by content hash.

## film.json reference

```jsonc
{
  "slug": "precision-drift",
  "format": { "width": 1920, "height": 1080, "fps": 30 },   // 1080x1920 for Shorts/Reels (portrait layouts built in)
  "voice": { "spec": "am_michael:0.6,am_puck:0.4", "speed": 1.05 },
  "music": { "bpm": 78, "key": "F", "seed": 7, "db": -18, "like": "assets/music/yt.mp3" /* optional */ },
  "transition": { "type": "fade", "duration": 0.8 },
  "lead": 0.7, "tail": 0.9, "strict": true,
  "sections": [
    { "id": "pain", "role": "pain", "duration": 10, "headline": "...", "sub": "...",
      "metric": { "label": "...", "from": 0, "value": 55, "prefix": "", "unit": "", "decimals": 0 },
      "series": [1, 2, 4, 8], "seriesLabel": "... · illustrative", "points": ["...", "..."],
      "narration": ["hook line", "fact line (metric reveals)", "consequence line"] },
    { "id": "solution", "role": "solution", "duration": 10, "transition": "smoothleft",
      "headline": "...", "steps": [{ "title": "...", "caption": "..." }],
      "narration": ["intro line", "step 1", "step 2", "step 3"] },
    { "id": "result", "role": "result", "duration": 10, "headline": "...",
      "metrics": [{ "name": "...", "baseline": 100, "result": 14.3, "unit": "", "decimals": 1 }],
      "takeaway": "...", "method": "...", "source": "...",
      "narration": ["intro line", "metric 1", "metric 2", "payoff"] }
  ]
}
```
Optional per section: `"chapter"` (rail label), `"eyebrow"`, `"scene": "custom.html"` (any
`window.seek(t)` scene; receives no injection, so read your own data).

## Review checklist (per film)
- Hook: pain headline + metric visible by ~3 s.
- Every cue reveals something; no element appears before its narration.
- Transition frames (contact sheet around each section boundary) show a clean dissolve, no pops.
- Numbers on screen = numbers in `film.json` = numbers in the source; illustrative data is labelled.
- Loudness ≈ −14 LUFS, true peak ≤ −1 dBTP (printed by `mix.sh`).
