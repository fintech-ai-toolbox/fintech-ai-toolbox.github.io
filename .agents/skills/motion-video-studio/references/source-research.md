# Source research — extracted content

Transcripts fetched with `youtube-transcript-api` on 2026-12-12; descriptions via `yt-dlp`;
AI4Next prompt pack and rule files downloaded from the tutorial page. Quotes are condensed
from auto-captions (minor wording may differ from speech).

---

## 1. Science Based AI — "How I make insane motion graphics with Claude Opus 5.5 (my exact workflow)"

- URL: https://www.youtube.com/watch?v=H6lBZ7AfDDE · published 2026-10-01 · 15:51
- Author context: head of marketing at a biotech startup (Stack Health); uses animations for science/health storytelling at work.
- Timestamps: 0:45 workflow · 1:51 style · 4:46 topic · 5:06 prompt · 7:04 effort level · 9:02 fixing first render · 10:06 sound with ElevenLabs · 11:19 Oppenheimer website · 13:39 hand-drawn peptide explainer · 14:53 good/bad at · 15:42 recap

### Claims
- Opus 5.5 is "really good at" animations built in **JavaScript**; one animation takes ~30 min end to end (10–15 min of model work per pass).
- It can sometimes one-shot, but **iterating gives better results**.
- Prompts do not need to be hyper-specific; the model understands rambling intent well.
- **Effort level:** high recommended, medium "pretty fine"; xhigh/max mostly waste credits.
- **Kurzgesagt style is too complex** for Opus to mimic; 3Blue1Brown, Data is Beautiful and **Neil Halloran** (animated data charts) are achievable styles.
- Sound is what takes it "from pretty good to world-class". Because the video is code, the model knows the exact frame of every event and can place SFX precisely.
- ElevenLabs pricing (corrected in description, Oct 2026): free tier, Starter $6/mo, Creator $22/mo.

### Workflow — 5 steps
1. **Style** — find a reference video/image to mimic.
   - Where: X/Twitter (search "Opus 5.5 animations"), YouTube channels with a distinct style, Pinterest (better for images and website styles).
   - Don't feed a whole 18-min video: **screen-record only the relevant section** (macOS `Cmd+Shift+5`). X lets you download many videos directly.
   - If you don't know a style, ask Claude to suggest channels/styles you can realistically reproduce.
2. **Topic** — pick something you/your company care about; ask Claude for ideas.
3. **Script + setup** — even without narration, think "what would a narrator say?" to drive the shot outline. Ask Claude for a **shot list** and to **research the data** (it pulled WHO data for the obesity demo).
4. **Iterate** — review, give plain-language feedback.
5. **Render** — including sound.

### Demo 1 — Obesity rates teaser (Neil Halloran style, 15 s)
- Prompt (condensed): attach screen recording; "create a really cool animated video using JavaScript that mimics this style… topic: obesity rates around the world (America is not the most obese)… 15-second teaser… come up with a shot list… research the internet for the data… give me the plan."
- Shot plan produced: camera tied to one white line drawing across smoke → pin pops "41% United States" (alone it feels #1) → camera eases out and rises → longer lines draw above the US revealing higher countries → pan speeds up → camera settles. Includes look/fonts and export plan.
- **Feedback iteration:** v1 lacked context ("what data are we looking at?") → "we need a title… white text, bigger, not visible right away; appears as the camera pulls out" → v2 adds "ADULT OBESITY".
- **Sound prompt:** "Can we use ElevenLabs to add sound effects? There's a ton of motion… think like a professional sound designer or animator."

### Demo 2 — Animated Oppenheimer website (vertical, ~10 s)
- Reference: a website screenshot (Pinterest-style). Prompt: short teaser, "doesn't have to be a video, a website with motion", copy the site style but about Oppenheimer as a revolutionary scientist, **no real photos, stylized design**, vertical (Reels), **simulated cursor moving and clicking**, "super premium", **"ask questions if needed."**
- Tip: always add "ask questions if needed" — a missed detail costs another 20-min render.
- Sound: "minimal and subtle, tech-launch vibes, no heavy risers or drops, make it feel alive."

### Demo 3 — Hand-drawn peptide explainer
- Reference: hand-drawn paper style with yellow highlights (catapult video). Topic: peptides ("why can't you just take peptides as a pill?"). ElevenLabs for voice + SFX.

### Good at / bad at
| Good | Bad |
|---|---|
| Motion graphics | Real footage |
| Charts and data | Detailed character acting |
| Explainers | Long pieces in one shot (build scene by scene) |
| UI / product animations | Heavy 3D and particles ("doesn't look nice") |
| Simple illustrated scenes | Judging its own taste → human in the loop |

---

## 2. AI4Next — "Claude Code Motion Graphics Tutorial: Pro Product Videos with Opus 5.5"

- URL: https://www.youtube.com/watch?v=6dQYT8Eb_C8 · published 2026-10-25 · 24:37
- Prompt pack + files: https://tools.ai4next.net/tutorials/claude-code-motion-graphics-tutorial-pro-product-videos-with-opus-5-5
- Credits shown: Chain @achxvi (avatar product video), Adrian @adriankuleszo (Figma designs to motion), DrewW @devteamdrew; Tommy Rossi (one-shot single HTML); Tony Din (replaced a ~$1,000 marketing video).

### Claims
- "The prompt may be only **10%** of the result. The other **90%** comes from the **harness**": what files the model can read, which tools it can use, whether it can check and fix its own work (run code, watch preview, improve).
- One-line prompts produce the "familiar AI look": centered text, blended-gradient background, basic animations.
- **Four paths from brief to MP4:**
  1. Draw everything with code (SVG, headless Chrome).
  2. A framework: **Remotion** (React), **HyperFrames**, **Diffusion Studio**.
  3. Mixed pipeline: image/video models make parts, AI tools assemble.
  4. Edit existing footage: cuts, captions, B-roll.
- Tommy Rossi's one-shot: all code in **one `index.html`**, **Playwright** captured frames one by one in headless browser, **FFmpeg** encoded MP4.
- Models **prefer building from scratch** without packages — even with HyperFrames installed, Opus wrote its own code. **Name the framework** if you want it used.
- A video can *look* right without following every instruction → compare against sources when real assets are required.

### Setup
Claude Code → project folder → model Opus 5.5 → **effort high**.

### Progression of prompts (verbatim from the prompt pack)
1. `10-second motion graphics video about a food delivery app. Motion graphics use animated text and graphics to tell a story.` → decent but generic.
2. `Use @Motion_Studio_Rules.md and make a dynamic 15-second motion graphics video that shows what an incredible motion designer you are and present your features (Claude) with your brand color, like it's your showreel for a résumé. go all out.` → "showreel" gives a clear format; "go all out" pushes creativity.
3. Same with `(https://www.figma.com/)`, `aspect ratio 16:9`, `with brand colors, components and all graphics assets that needed … never use hyperframe or remotion`.
4. Same for `https://tools.ai4next.net`.
5. Real-asset version:
   ```
   Make a 15-second motion graphics launch video for Figma (https://www.figma.com/)
   Hard rules:
   1- Visit the site first and use the real logo, colors, fonts and screenshots.
   2- Don't redraw the UI.
   3- Showreel energy, 16:9, synthesized music with UI clicks on the beat.
   4- Use actual product screenshot, logo, assets
   5- Must have music
   6- Use @Motion_Studio_Rules.md
   ```
6. Real assets + voiceover:
   ```
   Make a 20-second motion graphics launch video for Figma (https://www.figma.com/)
   Hard rules:
   Assets:
   - Visit the site. Use real screenshots (Playwright), the real logo, real colors and fonts.
   - Save everything to /assets and list what you found before you animate.
   - Never redraw the product UI from imagination. Crop and animate the real thing.
   Sound:
   - Original music, 120 BPM, synthesized in code. UI clicks and whooshes on the beat.
   - Voiceover: Follow the instructions in @Elevenlabs_Rules.md to generate the voiceover. If NARRATION_TEXT is not defined, you MUST write it yourself based on the video's story, tone, and pacing. Ensure the narration sounds natural, fits the video duration, and syncs with key visual moments. If NARRATION_TEXT is already provided, use it exactly as written.
   Format: …
   ```
7. Reference-video style transfer:
   ```
   Reference: @ref_video.mp4 (the motion launch film, 15s, 16:9)
   1. Use the provided video file @ref_video.mp4 as the reference. Do not download the video from any URL. Extract one frame every 0.5s with ffmpeg into ./refs/frames/ . Study them.
   2. Write ./docs/style_guide.md : palette (hex), type (family, weight, tracking), shot lengths, transition types, camera moves, texture/grain, how text enters and exits.
   3. Write ./docs/shotlist.md for a 15s 16:9 launch video about Figma (http://figma.com/) in THAT style.
   Use real screenshots and logo from the site. Take the grammar of the reference, never its content, logos or characters.
   4. Show me both files. Wait for my OK before any code.
   ```
   Reference library: **whatships.com** (startup launch videos made with Claude).
8. 5-section XML prompt (`<inputs> <direction> <structure> <build> <gotchas>`) — see the FTB adaptation in [prompt-library.md](prompt-library.md). Key ideas:
   - **One persistent morphing container**, no hard cuts; every transformation **initiated by a visible cursor action**.
   - **120 BPM, 4/4, 8 bars = 32 beats = 16 s**; something meaningful on every beat; begin on the downbeat.
   - Emotional progression stated explicitly (Possibility → Creation → … → Shared outcome).
   - Banned list: bouncy easing, glowing UI, gradients on chrome, random particles, generic HUDs, exaggerated 3D, fake AI agents, arbitrary transitions, dead time.
   - Build: single self-contained HTML, one canvas, public `window.seek(t)`, every property from absolute time; Playwright for official assets; **closed-form damped springs** with bounded overshoot, multi-target = sum of spring responses; separate leading/trailing edges for stretchy highlights; content enters after morph begins and leaves before the next; short directional blur only during fast moves.
   - Audio: Python + NumPy synthesis; **librosa** to verify beat positions/transients; SFX aligned to measured peaks; 8 two-second phrases; no copyrighted samples.
   - Render: headless Chrome 1920×1080 @ 60 fps, **4 temporal subframes blended per frame** for motion blur; audio captured separately and muxed.
   - **Loop validation:** first and last frame (and first derivative) match at t=0 and t=16, verified **numerically**.
   - Output validation: 960 frames, 32 beat events, readable labels, accurate logo, consistent accent.
   - Gotchas: never `will-change`/transform-scale live text (keeps text sharp); never invent product features or UI states; humans shown as humans, not AI agents.
   - Extra instruction: *"Before writing any code, show me a table of what happens on each of the 32 beats and wait for my approval."*

### Motion_Studio_Rules.md (original, 1.1 KB)
```
# Motion studio rules
## Render contract
- Every film is a pure function of time: `window.seek(t)` paints frame t.
- No CSS transitions, no setTimeout, no requestAnimationFrame in render mode,
  no state carried between frames. Seeded noise only (mulberry32), never Math.random.
- Render with `node render.mjs`, encode H.264 yuv420p, CRF 16.
## Look
- Banned defaults: centered title on gradient, everything fading in,
  corner labels and frame borders, glow on UI chrome, generic particle bursts.
- One display face, one UI face. One accent color unless the brief says otherwise.
- Every 2 to 4 seconds something new must happen on screen.
## Sound
- Score and SFX are synthesized in code unless a track is supplied.
- Place hits on the measured beat grid (beats.json). Loudness -14 LUFS.
## Loop before you show me anything
1. Render one frame per beat as a contact sheet and LOOK at it.
2. Score it 1-10 on: hook in first 2s, readability at phone size,
   motion quality, variety, brand accuracy, sound sync.
3. Fix the 3 worst problems. Repeat until every score is 8+.
4. Only then do the full render.
```

### Elevenlabs_Rules.md
Procedure reproduced (sanitized) in [elevenlabs-voiceover.md](elevenlabs-voiceover.md).

> [!CAUTION]
> The downloadable original file contains what appears to be a real API key embedded in plain text.
> It was **not** copied here. Never put keys in prompt files — use an environment variable.

### ElevenLabs setup tips from the video
- Developers → API keys → create key with **only Text-to-Speech permission** (least privilege).
- Voice Library → pick a voice → ⋯ → **Copy voice ID**.
- Voiceover rules: write the script if none is given; fit duration; sync explanations with on-screen feature moments; keep a provided script **word for word**; leave viewers time to listen.

---

## 3. Tiltwave Studios — "I Talked to Claude and Got a Math Animation (Manim Tutorial)"

- URL: https://www.youtube.com/watch?v=uH3ujSSLHow · published 2026-10-27 · 2:31
- Format itself is a **dark/faceless example**: two AI voices in dialogue ("day 2 of making videos about Claude"), no presenter on camera.

### Claims
- **Manim**: free, open-source Python library for math/explainer animations, created by Grant Sanderson (3Blue1Brown). (The community fork, Manim Community Edition, is what `pip install manim` installs.)
- Use it "whenever an idea is easier to see than to read": math, physics, algorithms, data structures, neural networks.
- Three wins: pixel-perfect precision (code decides everything), easy edits (change one line, re-render), free.
- Claude Code loop: write the scene → run the render → read errors → fix → tweak with you.

### Quick start (from description)
```bash
pip install manim            # needs Python ≥ 3.9 + FFmpeg; LaTeX (MacTeX on macOS) for MathTex
manim -pql scene.py HelloManim   # -p open when done, -ql low-quality preview
manim -qh scene.py HelloManim    # final high quality
```
Example prompt: *"Create a Manim scene that animates the Pythagorean theorem step by step. Use a right triangle, show the squares on each side, and display the equation a² + b² = c². Render it at low quality so I can preview it."*

---

## Cross-video synthesis (what to keep)

1. Reference first, then topic, then shot list/beat table, **approve before code**.
2. Deterministic renderer: `seek(t)` + headless Chrome + FFmpeg (or Remotion/Manim when named).
3. Rules file in the project folder referenced with `@` on every prompt.
4. Real data, real assets, saved and listed before animating.
5. Self-review contact sheet with numeric scores before full render.
6. Sound on a measured beat grid; voiceover synced to visual moments.
7. Iterate with plain-language feedback; human taste is the final gate.
