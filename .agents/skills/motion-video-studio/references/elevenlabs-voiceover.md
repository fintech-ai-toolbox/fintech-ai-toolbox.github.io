# ElevenLabs voiceover — safe procedure

Adapted from AI4Next's `Elevenlabs_Rules.md`. Hardened: the key never appears in files.

## One-time setup
1. elevenlabs.io → Developers → API keys → **Create key** with only the *Text to Speech* permission.
2. Store it outside the repo: `export ELEVENLABS_API_KEY=...` (shell profile or a git-ignored `.env.local`).
3. Voice Library → choose a voice → ⋯ → **Copy voice ID**. Use only voices you are licensed to use
   commercially; never clone a real person's voice without written consent.

## Prompt block (give to Claude Code)
```text
Generate a voice-over audio file using the ElevenLabs Text-to-Speech API.

## Variables
- API_KEY: read from environment variable ELEVENLABS_API_KEY (never print it)
- VOICE_ID: {{VOICE_ID}}
- NARRATION_TEXT: {{NARRATION_TEXT}}

## Instructions
1. POST https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128
2. Headers: xi-api-key: $ELEVENLABS_API_KEY ; Content-Type: application/json
3. Body: {"text": "<NARRATION_TEXT>", "model_id": "eleven_v4"}
   If eleven_v4 errors, retry with "eleven_v3", then "eleven_multilingual_v2".
4. Save the binary response to audio/narration.mp3.
5. Verify HTTP 200 and `file audio/narration.mp3` reports MPEG audio. Otherwise print the error body and stop.

## Rules
- Pass the key only via header from the environment. Never write it into any file, log, or commit.
- Do not modify, translate or "improve" NARRATION_TEXT when it is provided.
- If NARRATION_TEXT is empty, write it yourself from the shot list: natural, fits the duration,
  explains each key visual at the moment it appears, leaves breathing room.
- Report: output path, file size, duration (ffprobe), model_id used.
```

## Syncing narration to the film
- Get word timestamps (ElevenLabs "with timestamps" endpoint or a local aligner such as whisper)
  and write `audio/narration.words.json`; key the visual beats to those times.
- Duck music by ~8–10 dB under speech; keep voice peaks ≈ −3 dBFS before final loudnorm.
- Mux: `ffmpeg -i film.mp4 -i mix.wav -c:v copy -c:a aac -b:a 192k -shortest out.mp4`.
