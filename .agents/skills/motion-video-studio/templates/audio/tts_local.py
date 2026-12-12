#!/usr/bin/env python3
"""Free local narration for Fintech AI Toolbox videos (Kokoro-82M, Apache-2.0, runs on CPU).

Default voice: American English male, youthful but confident = blend of
`am_michael` (warm, assured) 60% + `am_puck` (younger, upbeat) 40%.

Script format (one cue per line; blank lines ignored; '#' comments):
    Same workload. Less compute.
    [pause 0.6]
    We cut CPU consumption by forty-five percent.

Outputs:
    <out>.wav          24 kHz mono narration
    <out>.cues.json    start/end seconds of every line -> key your visual beats to these

Setup (once):
    uv venv -p 3.12 .venv && uv pip install -p .venv/bin/python kokoro-onnx soundfile numpy
    mkdir -p models && cd models && \
      curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx && \
      curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

Usage:
    python tts_local.py script.txt audio/narration
    python tts_local.py script.txt audio/narration --voice am_michael --speed 1.05
    python tts_local.py --samples audio/voice-samples      # audition candidate voices
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

DEFAULT_VOICE = "am_michael:0.6,am_puck:0.4"
CANDIDATES = [
    "am_michael:0.6,am_puck:0.4",  # default: confident + youthful
    "am_michael",                  # warm, assured, slightly older
    "am_puck",                     # youthful, upbeat
    "am_fenrir",                   # deeper, authoritative
    "am_michael:0.5,am_fenrir:0.5" # calm authority
]
SAMPLE_TEXT = (
    "Same workload. Less compute. "
    "In this benchmark, we cut CPU consumption by forty-five percent, "
    "and the efficiency index climbed to ninety-four point eight. Here's how."
)
PAUSE_RE = re.compile(r"^\[pause\s+([0-9.]+)\]$", re.I)
LINE_GAP = 0.35  # seconds of silence between cues
MODELS = Path(__file__).resolve().parent / "models"


def load(models: Path) -> Kokoro:
    return Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))


def voice_style(k: Kokoro, spec: str):
    """'am_michael' or 'am_michael:0.6,am_puck:0.4' -> style vector (weights normalized)."""
    parts = [p.split(":") for p in spec.split(",")]
    if len(parts) == 1 and len(parts[0]) == 1:
        return parts[0][0]
    weights = np.array([float(p[1]) if len(p) > 1 else 1.0 for p in parts])
    weights = weights / weights.sum()
    return sum(w * k.get_voice_style(p[0]) for w, p in zip(weights, parts))


def synth(k: Kokoro, text: str, voice, speed: float):
    samples, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
    return np.asarray(samples, dtype=np.float32), sr


def render_script(k: Kokoro, script: Path, out: Path, voice_spec: str, speed: float) -> None:
    voice = voice_style(k, voice_spec)
    chunks, cues, t, sr = [], [], 0.0, 24000
    for raw in script.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        m = PAUSE_RE.match(line)
        if m:
            sec = float(m.group(1))
            chunks.append(np.zeros(int(sec * sr), np.float32))
            t += sec
            continue
        audio, sr = synth(k, line, voice, speed)
        dur = len(audio) / sr
        cues.append({"text": line, "start": round(t, 3), "end": round(t + dur, 3)})
        chunks += [audio, np.zeros(int(LINE_GAP * sr), np.float32)]
        t += dur + LINE_GAP
    full = np.concatenate(chunks) if chunks else np.zeros(1, np.float32)
    full = 0.89 * full / max(1e-6, float(np.max(np.abs(full))))  # peak ~ -1 dBFS
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out.with_suffix(".wav"), full, sr)
    meta = {"voice": voice_spec, "speed": speed, "sample_rate": sr, "duration": round(len(full) / sr, 3), "cues": cues}
    out.with_suffix(".cues.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"{out.with_suffix('.wav')}  {meta['duration']}s  {len(cues)} cues  voice={voice_spec}")


def render_samples(k: Kokoro, outdir: Path, speed: float) -> None:
    outdir.mkdir(parents=True, exist_ok=True)
    for spec in CANDIDATES:
        audio, sr = synth(k, SAMPLE_TEXT, voice_style(k, spec), speed)
        name = spec.replace(":", "").replace(",", "+").replace(".", "")
        sf.write(outdir / f"{name}.wav", audio, sr)
        print(f"{outdir / (name + '.wav')}  {len(audio) / sr:.1f}s")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script", nargs="?", type=Path)
    ap.add_argument("out", nargs="?", type=Path)
    ap.add_argument("--voice", default=DEFAULT_VOICE)
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--models", type=Path, default=MODELS)
    ap.add_argument("--samples", type=Path, help="write candidate voice samples to this folder")
    a = ap.parse_args()
    k = load(a.models)
    if a.samples:
        render_samples(k, a.samples, a.speed)
    elif a.script and a.out:
        render_script(k, a.script, a.out, a.voice, a.speed)
    else:
        ap.error("give <script> <out> or --samples <dir>")


if __name__ == "__main__":
    main()
