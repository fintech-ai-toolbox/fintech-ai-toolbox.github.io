#!/usr/bin/env python3
"""Procedural lo-fi "deep focus" music bed — 100% original, synthesized in code, no samples.

Why procedural: no Content ID claims, no attribution, deterministic (same seed = same track),
loops seamlessly, and can be locked to the video's beat grid.

Focus-music design rules baked in:
  * 70–90 BPM, steady groove, no vocals, no sudden drops or risers.
  * Warm low-passed spectrum (nothing harsh above ~7 kHz), narrow dynamic range.
  * Jazzy extended chords (maj9 / m9 / 9sus) on an FM electric piano, soft sub bass,
    dusty swung drums, vinyl crackle, slow pad.
  * Interesting but not distracting: a sparse pentatonic motif mutates every 4 bars,
    sections evolve every 8 bars (intro -> groove -> motif -> breathe -> groove ...).

"Use YouTube Audio Library as creative base": pass --like <track.mp3> (a track you downloaded
from YouTube Studio > Audio Library). The script measures its tempo, key and brightness with
librosa and composes an ORIGINAL bed with the same feel. No audio from the reference is used.

Usage:
    python lofi_bed.py audio/music.wav --duration 20
    python lofi_bed.py audio/music.wav --duration 90 --bpm 80 --key F --seed 7
    python lofi_bed.py audio/music.wav --duration 60 --like assets/music/yt_reference.mp3
Writes <out>.wav (44.1 kHz stereo, peak -3 dBFS) and <out>.beats.json (beat grid for the video).
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6,
        "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
# Voicings in semitones above the major-key tonic.
CHORDS = {
    "ii9": [2, 5, 9, 12, 16],
    "V9sus": [7, 12, 14, 17, 21],
    "Imaj9": [0, 4, 7, 11, 14],
    "vi9": [-3, 0, 4, 7, 11],
    "IVmaj9": [5, 9, 12, 16, 19],
    "iii7": [4, 7, 11, 14],
}
PROG_MAJOR = ["ii9", "V9sus", "Imaj9", "vi9", "IVmaj9", "iii7", "ii9", "V9sus"]
PROG_MINOR = ["vi9", "IVmaj9", "ii9", "V9sus", "vi9", "iii7", "IVmaj9", "V9sus"]
PENTA = [0, 2, 4, 7, 9, 12, 14, 16]


def mtof(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, hz, order=2):
    return sosfilt(butter(order, hz, "low", fs=SR, output="sos"), x)


def hp(x, hz, order=2):
    return sosfilt(butter(order, hz, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


# ------------------------------------------------------------------ instruments
def epiano(freq, dur, vel, rng):
    """FM electric piano (Rhodes-like): ratio 1 carrier/mod, decaying index, bell partial, tremolo."""
    n = int((dur + 1.6) * SR)
    t = np.arange(n) / SR
    drift = 1 + 0.0015 * np.sin(2 * np.pi * 0.17 * t + rng.uniform(0, 6))  # tape wow ~ ±2.6 cents
    idx = 0.25 + 1.6 * np.exp(-t * 6)
    body = np.sin(2 * np.pi * freq * drift * t + idx * np.sin(2 * np.pi * freq * drift * t))
    bell = 0.12 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t * 9)
    env = (1 - np.exp(-t * 400)) * np.exp(-t * 1.1)
    rel = np.clip((dur + 1.6 - t) / 0.4, 0, 1)
    trem = 1 - 0.08 * (1 + np.sin(2 * np.pi * 4.2 * t)) / 2
    return vel * (body + bell) * env * rel * trem


def pluck(freq, vel):
    """Soft kalimba-ish motif voice."""
    t = np.arange(int(1.2 * SR)) / SR
    tone = np.sin(2 * np.pi * freq * t + 0.6 * np.exp(-t * 12) * np.sin(2 * np.pi * freq * 3 * t))
    return vel * tone * (1 - np.exp(-t * 600)) * np.exp(-t * 3.2)


def bass(freq, dur, vel):
    t = np.arange(int((dur + 0.15) * SR)) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
    env = (1 - np.exp(-t * 200)) * np.clip((dur + 0.15 - t) / 0.15, 0, 1) * np.exp(-t * 0.8)
    return vel * np.tanh(1.6 * s) * env


def pad(freqs, dur):
    t = np.arange(int(dur * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t) for f in freqs)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.0).clip(0)
    return lp(s * env / len(freqs), 1400)


def kick(vel):
    t = np.arange(int(0.45 * SR)) / SR
    f = 45 + 75 * np.exp(-t * 30)
    return vel * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)


def snare(vel, rng):
    t = np.arange(int(0.25 * SR)) / SR
    noise = bp(rng.standard_normal(len(t)), 1200, 5200) * np.exp(-t * 22)
    tone = 0.5 * np.sin(2 * np.pi * 185 * t) * np.exp(-t * 30)
    return vel * (noise * 0.9 + tone)


def hat(vel, rng, open_=False):
    t = np.arange(int((0.18 if open_ else 0.05) * SR)) / SR
    return vel * hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * (18 if open_ else 90))


def crackle(n, rng):
    x = np.zeros(n)
    pops = rng.random(n) < 0.00035
    x[pops] = rng.standard_normal(pops.sum()) * rng.random(pops.sum())
    hiss = lp(rng.standard_normal(n), 3500) * 0.012
    return bp(x, 800, 6000) * 0.5 + hiss


def reverb_ir(seconds, rng):
    t = np.arange(int(seconds * SR)) / SR
    ir = rng.standard_normal((len(t), 2)) * np.exp(-t * 3.2)[:, None]
    return lp(ir.T, 5000) / 20


# ------------------------------------------------------------------ reference analysis
def analyze_reference(path: Path) -> dict:
    import librosa  # optional dependency, only for --like

    y, sr = librosa.load(str(path), sr=22050, mono=True, duration=120)
    tempo = float(np.atleast_1d(librosa.beat.beat_track(y=y, sr=sr)[0])[0])
    while tempo > 95:
        tempo /= 2
    while tempo < 65:
        tempo *= 2
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr).mean(axis=1)
    major = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
    minor = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
    scores = [(np.corrcoef(chroma, np.roll(p, k))[0, 1], k, mode) for k in range(12)
              for p, mode in ((major, "major"), (minor, "minor"))]
    _, k, mode = max(scores)
    centroid = float(np.median(librosa.feature.spectral_centroid(y=y, sr=sr)))
    tonic = (k + 3) % 12 if mode == "minor" else k  # relative major tonic
    return {"bpm": round(tempo, 1), "tonic": tonic, "mode": mode,
            "cutoff": float(np.clip(centroid * 2.2, 3500, 8000)), "reference": path.name}


# ------------------------------------------------------------------ composition
def compose(duration, bpm, tonic, mode, cutoff, seed):
    rng = np.random.default_rng(seed)
    beat = 60 / bpm
    bar = 4 * beat
    bars = max(4, int(round(duration / bar / 4)) * 4)  # whole 4-bar phrases for clean loops
    length = bars * bar
    n = int(length * SR)
    tail = int(3 * SR)
    stems = {k: np.zeros(n + tail) for k in ("keys", "bass", "drums", "motif", "pad")}
    prog = PROG_MINOR if mode == "minor" else PROG_MAJOR
    root = 48 + tonic  # tonic around C3..B3
    swing = 0.14

    def add(stem, start, sig):
        i = int(start * SR)
        j = min(len(stems[stem]), i + len(sig))
        if i < j:
            stems[stem][i:j] += sig[: j - i]

    def step_time(b, step):  # 16 steps per bar, swung off-16ths
        s = b * bar + step * beat / 4
        return s + (swing * beat / 4 if step % 2 else 0)

    motif = rng.choice(PENTA, size=6)
    for b in range(bars):
        # 0 intro (keys+pad), 1 groove, 2 groove+motif, 3 breathe (no kick/snare) on the last
        # 2 bars of every 16 -> evolves every 8 bars, never static, never dramatic.
        intro = 1 if bars <= 8 else 2
        rel = b - intro
        if b < intro:
            section = 0
        elif rel % 16 in (14, 15):
            section = 3
        else:
            section = 1 if (rel // 8) % 2 == 0 else 2
        chord = [root + 12 + iv for iv in CHORDS[prog[b % len(prog)]]]
        # keys: two strummed hits per bar, humanized
        for hit, (pos, dur) in enumerate(((0, 2.2 * beat), (2.5, 1.4 * beat))):
            if section == 0 and hit == 1:
                continue
            for v, m in enumerate(chord):
                vel = 0.16 * rng.uniform(0.8, 1.0) * (0.85 if hit else 1)
                add("keys", b * bar + pos * beat + v * 0.014 + rng.uniform(0, 0.006), epiano(mtof(m), dur, vel, rng))
        add("pad", b * bar, pad([mtof(m) for m in chord[:3]], bar + 0.6) * 0.05)
        if section in (1, 2, 3):
            r = root - 12 + CHORDS[prog[b % len(prog)]][0]
            add("bass", b * bar, bass(mtof(r), 1.6 * beat, 0.26))
            add("bass", step_time(b, 10), bass(mtof(r), 0.9 * beat, 0.19))
        if section in (1, 2):
            kicks = [0, 10] if b % 4 != 3 else [0, 7, 10]
            for s in kicks:
                add("drums", step_time(b, s), kick(0.42))
            for s in (4, 12):
                add("drums", step_time(b, s) + 0.012, snare(0.22, rng))
        if section in (1, 2, 3):
            for s in range(0, 16, 2):
                vel = (0.07 if s % 4 == 0 else 0.045) * rng.uniform(0.8, 1.1)
                add("drums", step_time(b, s), hat(vel, rng, open_=(s == 14 and b % 4 == 3)))
        if (section == 2 or (section == 1 and bars <= 8)) and b % 4 in (0, 2):
            if b % 4 == 0:  # mutate the motif every phrase: keep it interesting, never busy
                i = rng.integers(len(motif))
                motif[i] = rng.choice(PENTA)
            for k, iv in enumerate(motif[:4] if b % 8 < 4 else motif[2:]):
                add("motif", step_time(b, 2 + k * 3), pluck(mtof(root + 24 + iv), 0.09))

    # sidechain-style pump on keys/pad from the kick grid (gentle, focus-friendly)
    t = np.arange(n + tail) / SR
    phase = (t % beat) / beat
    pump = 1 - 0.18 * np.exp(-phase * 9)
    keys = stems["keys"] * pump
    padv = stems["pad"] * pump

    dry_l = keys * 0.95 + padv + stems["bass"] + stems["drums"] + stems["motif"] * 0.8
    dry_r = keys * 1.05 + padv + stems["bass"] + stems["drums"] + stems["motif"] * 1.2
    dry_r = np.roll(dry_r, int(0.007 * SR))  # subtle Haas width
    send = keys + stems["motif"] * 1.5 + padv
    ir = reverb_ir(2.2, rng)
    wet_l = fftconvolve(send, ir[0])[: n + tail]
    wet_r = fftconvolve(send, ir[1])[: n + tail]
    mix = np.stack([dry_l + 0.35 * wet_l, dry_r + 0.35 * wet_r])

    # seamless loop: fold the tail back onto the start, then texture + tone
    loop = mix[:, :n].copy()
    loop[:, :tail] += mix[:, n:n + tail]
    loop += crackle(n, rng)[None, :]
    loop = lp(hp(loop, 35), cutoff)
    loop = np.tanh(1.2 * loop / max(1e-6, np.max(np.abs(loop)))) * 0.707  # gentle tape saturation, -3 dBFS
    beats = [round(i * beat, 4) for i in range(bars * 4)]
    return loop.T.astype(np.float32), {"bpm": bpm, "bars": bars, "duration": round(length, 3),
                                       "beat_seconds": round(beat, 5), "beats": beats}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out", type=Path)
    ap.add_argument("--duration", type=float, default=30, help="target seconds (rounded to 4-bar phrases)")
    ap.add_argument("--bpm", type=float, default=78)
    ap.add_argument("--key", default="F", help="major-key tonic, e.g. F, Eb, A")
    ap.add_argument("--minor", action="store_true", help="minor-flavoured progression")
    ap.add_argument("--cutoff", type=float, default=6500, help="master low-pass Hz (warmth)")
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--like", type=Path, help="reference track (e.g. YouTube Audio Library) to match feel")
    a = ap.parse_args()

    bpm, tonic, mode, cutoff, ref = a.bpm, NOTE[a.key], "minor" if a.minor else "major", a.cutoff, None
    if a.like:
        ref = analyze_reference(a.like)
        bpm, tonic, mode, cutoff = ref["bpm"], ref["tonic"], ref["mode"], ref["cutoff"]
        print(f"reference {ref}")
    audio, meta = compose(a.duration, bpm, tonic, mode, cutoff, a.seed)
    a.out.parent.mkdir(parents=True, exist_ok=True)
    wav = a.out.with_suffix(".wav")
    sf.write(wav, audio, SR)
    meta.update({"seed": a.seed, "tonic_pc": tonic, "mode": mode, "cutoff": round(cutoff), "reference": ref,
                 "license": "Original procedural composition (Fintech AI Toolbox). No samples."})
    a.out.with_suffix(".beats.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"{wav}  {meta['duration']}s  {meta['bars']} bars @ {bpm} BPM  key pc={tonic} {mode}")


if __name__ == "__main__":
    main()
