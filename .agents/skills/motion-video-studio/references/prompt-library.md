# Prompt library

Copy, fill the `{{…}}` slots, and keep `@motion-studio-rules.md` in the project folder.
Always use Opus with effort **high**.

---

## P1 — Benchmark film (HTML + seek(t), 16:9, ~20 s)

```xml
<inputs>
Subject: {{BENCHMARK_NAME}} — {{ONE_LINE_CLAIM}}
Data: @data/{{slug}}.json (baseline, result, unit, n, method, source for every metric). Do not invent numbers.
Brand: Fintech AI Toolbox. Follow @motion-studio-rules.md and @visual-identity/DESIGN_SYSTEM_SPEC.md.
Music: original minimal electronic track synthesized in Python at 120 BPM; soft clicks on data reveals.
Format: 1920×1080, 60 fps, 20 s (10 bars of 4/4 at 120 BPM = 40 beats).
</inputs>
<direction>
Tone: technical research environment, calm and precise, "evidence over hype".
Look: #0A1624 canvas, rectangular panels, Roboto Thin numbers, teal = improvement, amber = baseline.
Glow only on data cores (line strokes, bar tips), three layers, subtle.
Emotional progression: Question → Baseline → Intervention → Result → Evidence → Takeaway.
Banned: centered title on gradient, everything fading in, particles, HUDs, bouncy easing, dead time.
</direction>
<structure>
Bars 1–2 (0–4 s): hook — the question as an editorial headline that builds word by word; eyebrow "BENCHMARK".
Bars 3–4 (4–8 s): baseline bars draw in amber with count-up values and units.
Bars 5–6 (8–12 s): result bars grow in teal beside each baseline; deltas pop on the beat.
Bars 7–8 (12–16 s): one line/area chart draws the trend; annotate the key inflection.
Bars 9–10 (16–20 s): takeaway sentence + method note (n, environment) + source line + FTB signature.
</structure>
<build>
1. One self-contained scene.html with SVG, public window.seek(t), window.__FILM and window.__READY.
2. All properties from absolute time; analytic springs; count-ups use tabular numerals.
3. Render with node render.mjs; 4 subframes per frame only if motion blur is requested.
4. Self-review loop from the rules file before the full render.
</build>
<gotchas>
- Numbers on screen must equal data JSON values after rounding rules stated in the JSON.
- Never show a delta without its baseline and unit.
- Text stays sharp: no CSS scale on text.
</gotchas>
Before writing any code, show me the 40-beat table and wait for my approval. Ask questions if anything is unclear.
```

---

## P2 — Reference-style transfer (any reference clip)

```text
Reference: @refs/ref_video.mp4 ({{duration}}s, {{aspect}})
1. Use the provided file. Do not download anything. Extract one frame every 0.5s with ffmpeg into ./refs/frames/ and study them.
2. Write ./docs/style_guide.md: palette (hex), type (family, weight, tracking), shot lengths, transition types,
   camera moves, texture/grain, how text enters and exits, rhythm relative to music.
3. Map that grammar onto the Fintech AI Toolbox tokens (@motion-studio-rules.md). Where they conflict, FTB wins on
   color/typography; the reference wins on rhythm, camera and transitions.
4. Write ./docs/shotlist.md for a {{duration}}s video about {{TOPIC}} in THAT grammar.
Take the grammar of the reference, never its content, logos or characters.
Show me both files. Wait for my OK before any code.
```

## P3 — Natural "rambling" prompt (Science Based AI style, data teaser)

```text
I want to create a really cool animated video using JavaScript that mimics the style of the clip I attached.
Topic: {{TOPIC — e.g. "LLM inference cost per 1k invoices across providers; the cheapest model is not the cheapest pipeline"}}.
Think a 15-second teaser in the reference style. Come up with a shot list: what animations, what data, what a narrator
would say. Research and cite the data (or use @data/{{slug}}.json). Follow @motion-studio-rules.md.
Ask me questions if needed, then give me the plan before building.
```
Follow-up feedback examples (plain language works):
- "Viewers lack context — add a title, larger, white, appearing only as the camera pulls out."
- "Add sound effects like a professional sound designer; subtle, tech-research vibes, no heavy risers."

## P4 — Product / tool walkthrough with real assets

```text
Make a {{N}}-second motion graphics launch video for {{PRODUCT}} ({{URL}}).
Hard rules:
Assets:
- Visit the site with Playwright. Use real screenshots, the real logo, real colors and fonts.
- Save everything to /assets and list what you found before you animate.
- Never redraw the product UI from imagination. Crop and animate the real thing.
Sound:
- Original music, 120 BPM, synthesized in code. UI clicks and whooshes on the beat.
- Voiceover per @elevenlabs-voiceover.md. If NARRATION_TEXT is empty, write it to fit the story and duration;
  if provided, use it word for word.
Format: 16:9, 60 fps. Use @motion-studio-rules.md.
Show me the asset list and beat table first.
```

## P5 — Manim math/statistics explainer

```text
Create a Manim Community scene in scenes/{{slug}}.py that explains {{CONCEPT — e.g. "why p95 latency matters more
than the mean for payment APIs"}} step by step.
- Background #0A1624, text #E8E7DF, teal #48B9A7 for the main object, amber #D9AD68 for the baseline/reference.
- Font Roboto (weight THIN for titles), tabular numbers.
- Use real data from @data/{{slug}}.json when plotting.
- Render low quality first (manim -pql), read any errors, fix them, show me a contact sheet, then render -qh.
Keep each scene under 20 s; I will assemble them.
```

## P6 — Dark-channel episode (faceless, vertical or horizontal)

```text
Produce episode {{N}} of "{{SERIES_NAME}}" — a faceless explainer about {{TOPIC}} for {{PLATFORM}} ({{9:16|16:9}}, {{45–90}}s).
1. Research: collect 3–5 verifiable facts with sources into data/{{slug}}.json. Flag anything uncertain.
2. Script: hook in the first 2 s (a surprising number or contradiction), one idea per 4–6 s, payoff, CTA.
   Include our own analysis/benchmark result — not just a recap of public sources.
3. Shot list: each line of narration → one visual (chart, diagram, UI, Manim equation). No stock-footage filler.
4. Voice per @elevenlabs-voiceover.md; burn-in captions (Roboto Light, max 2 lines, safe area).
5. Build with @motion-studio-rules.md, scene by scene; contact sheet + scores; then render.
6. Write upload metadata: title (≤ 60 chars), description with sources, chapters, tags, AI-content disclosure note.
Show me the script and shot list first.
```

## P7 — Style discovery

```text
I want consistent animated content for Fintech AI Toolbox (AI engineering for financial systems, benchmarks,
evidence). Suggest 8 animation styles/channels I could realistically reproduce with JavaScript or Manim
(e.g. 3Blue1Brown, Neil Halloran, Data is Beautiful), explain what makes each recognizable, how well Opus can
reproduce it, and which fits our dark technical identity. Avoid styles too complex to reproduce (e.g. Kurzgesagt).
```
