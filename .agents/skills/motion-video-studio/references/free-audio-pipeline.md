# Free audio pipeline — music + American-English narration (no paid services)

Default for all Fintech AI Toolbox videos. ElevenLabs stays optional
([elevenlabs-voiceover.md](elevenlabs-voiceover.md)).

```mermaid
flowchart LR
  S["script.txt (EN-US)"] --> T["tts_local.py (Kokoro)"] --> N["narration.wav + cues.json"]
  R["YouTube Audio Library track (optional reference)"] --> L["lofi_bed.py --like"]
  L --> M["music.wav + beats.json"]
  N --> V["scene.html: key beats to cues"]
  M --> V
  V --> F["render.mjs → film.mp4"]
  F --> X["mix.sh: duck + -14 LUFS + mux"]
  N --> X
  M --> X
  X --> O["final.mp4"]
```

## 1. Voice — Kokoro-82M (Apache-2.0, local, CPU)

- Brand voice: **American English, young male, confident** = blend `am_michael:0.6,am_puck:0.4`
  (Michael = warm, assured; Puck = younger, upbeat). Alternatives in `--samples`:
  `am_michael`, `am_puck`, `am_fenrir` (deeper), `am_michael:0.5,am_fenrir:0.5` (calm authority).
- Speed 1.0–1.08 for explainers; 1.05 fits benchmark films.
- One cue per script line → `cues.json` gives start/end per line. **Build the scene timeline from
  the cues** (film duration = last cue end + ~1.5 s), not the other way round.
- Write numbers the way they should be spoken ("forty-five percent", "ninety-four point eight").
- Upgrade path for even more human delivery: **Chatterbox** (MIT, zero-shot cloning) with
  *your own* recorded voice (consent solved). Never clone someone else's voice.
- Avoid for monetized content: F5-TTS and XTTS weights (non-commercial licenses).

Setup and use:
```bash
cd .agents/skills/motion-video-studio/templates/audio
uv venv -p 3.12 .venv && uv pip install -p .venv/bin/python kokoro-onnx soundfile numpy scipy librosa
mkdir -p models && (cd models && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin)
.venv/bin/python tts_local.py --samples voice-samples          # audition
.venv/bin/python tts_local.py script.txt audio/narration --speed 1.05
```
`models/` (~350 MB) is git-ignored.

## 2. Music — focus lo-fi

### Default: procedural bed (`lofi_bed.py`)
Original composition generated in code: FM electric piano with jazzy maj9/m9/9sus chords, soft sub
bass, swung dusty drums, vinyl crackle, slow pad, pentatonic motif that mutates every 4 bars.
Arrangement evolves every 8 bars (intro → groove → groove+motif → 2-bar breathe), loops seamlessly,
78 BPM / F major by default, warm low-pass master. Deterministic by `--seed`.
No Content ID, no attribution, beat grid exported to `beats.json` for cut/hit sync.

```bash
.venv/bin/python lofi_bed.py audio/music.wav --duration 60                 # 78 BPM, F, seed 7
.venv/bin/python lofi_bed.py audio/music.wav --duration 60 --bpm 72 --key Eb --minor --seed 21
```

### YouTube Audio Library as creative base
1. YouTube Studio → **Audio Library** → filters: Genre *Ambient* / *Electronic* / *Hip Hop & Rap* (lo-fi),
   Mood *Calm*, Attribution *not required*. Download 3–5 tracks you like into `assets/music/` (git-ignored).
2. Either:
   - **Use the track directly** in the final mix (`mix.sh film.mp4 assets/music/track.mp3 ...`).
     Safe on YouTube; check the track's license line before using on other platforms and add
     attribution in the description when the library requires it.
   - **Use it as a reference** (recommended for brand consistency across platforms):
     `lofi_bed.py audio/music.wav --like assets/music/track.mp3` measures tempo, key and brightness
     with librosa and composes an original bed with the same feel. No reference audio is copied.
3. Other free sources (verify license per track): Pixabay Music (occasional Content ID claims),
   Free Music Archive / Incompetech (CC BY → credit required). Avoid MusicGen weights (CC BY-NC).
   ACE-Step (open-weights music model) is an option for richer generated tracks; confirm the
   license on its model card and expect slow generation without a GPU.

### Focus-music checklist
- 70–90 BPM, no vocals, no risers/drops, loudness range ≤ 7 LU.
- Warm spectrum (master low-pass 5–7 kHz), music −18 to −22 dB under narration, ducked when voice speaks.
- Something changes every 8 bars (motif, hats, breathe) so it stays interesting without pulling attention.

## 3. Mix and mux (`mix.sh`)
```bash
VOICE_DELAY=0.4 MUSIC_DB=-18 ./mix.sh out/film.mp4 audio/music.wav audio/narration.wav out/final.mp4
```
Loops/trims music to the video, fades, sidechain-ducks music under voice, compresses voice lightly,
normalizes to **−14 LUFS / −1 dBTP**, muxes AAC 192k (video copied). Prints measured loudness.

## 4. Verified test (2026-12-12)
- 4-line benchmark script, voice `am_michael:0.6,am_puck:0.4` @ 1.05 → 10.1 s, 4 cues.
- `lofi_bed.py --like` on a generated bed recovered 78.3 BPM / F major.
- Final mix on the 12 s benchmark film: −14.8 LUFS integrated, −1.0 dBTP, H.264 + AAC.
