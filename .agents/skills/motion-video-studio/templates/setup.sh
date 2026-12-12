#!/usr/bin/env bash
# One-time setup for the motion-video-studio toolkit (render + free audio).
set -euo pipefail
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { echo "install ffmpeg (brew install ffmpeg)"; exit 1; }
command -v uv >/dev/null || { echo "install uv (brew install uv)"; exit 1; }

echo "▸ node deps (playwright)"
npm install --silent
npx playwright install chromium >/dev/null 2>&1 || echo "  (bundled chromium not installed; render.mjs falls back to Google Chrome)"

echo "▸ python venv (kokoro-onnx, numpy, scipy, librosa)"
cd audio
[ -d .venv ] || uv venv -q -p 3.12 .venv
uv pip install -q -p .venv/bin/python kokoro-onnx soundfile numpy scipy librosa

echo "▸ kokoro models (~350 MB, once)"
mkdir -p models
BASE=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -f models/kokoro-v1.0.onnx ] || curl -sL -o models/kokoro-v1.0.onnx "$BASE/kokoro-v1.0.onnx"
[ -f models/voices-v1.0.bin ] || curl -sL -o models/voices-v1.0.bin "$BASE/voices-v1.0.bin"
echo "✓ ready:  audio/.venv/bin/python film.py films/precision-drift/film.json --plan"
