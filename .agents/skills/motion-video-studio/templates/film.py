#!/usr/bin/env python3
"""ftb-film — build a video from short sections (Pain → Solution → Result) and join them
with smooth transitions, one continuous music bed and per-section narration.

    film.json ──► plan ──► narration per section (Kokoro) ──► timing (narration drives length)
                    │
                    ├──► scene per section (sections/section.html + data + cues) ──► render.mjs ──► sNN.mp4
                    └──► xfade chain ──► video.mp4 ──► music bed (lofi_bed) ──► mix.sh ──► <slug>.mp4

Usage (run with the audio venv so Kokoro is available):
    audio/.venv/bin/python film.py films/example/film.json --plan      # narration + storyboard only
    audio/.venv/bin/python film.py films/example/film.json             # full build
    audio/.venv/bin/python film.py films/example/film.json --only result   # re-render one section
    audio/.venv/bin/python film.py films/example/film.json --review    # + contact sheets

Outputs go to <film dir>/build/: storyboard.md (beat table to approve), timeline.json,
sections/<id>.{html,mp4,wav,cues.json}, video.mp4, narration.wav, music.wav, <slug>.mp4.
Sections are cached by content hash: only changed sections re-render.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "audio"))

DEFAULT_CHAPTERS = {"pain": "The problem", "solution": "The approach", "result": "The result"}
DEFAULT_EYEBROW = {"pain": "THE PROBLEM", "solution": "THE APPROACH", "result": "THE RESULT"}
# ffmpeg xfade transitions that read as calm/"smooth" with the FTB look.
SMOOTH = {"fade", "dissolve", "fadeblack", "smoothleft", "smoothright", "smoothup", "smoothdown",
          "fadegrays", "wipeleft", "slideleft", "circleopen", "hblur"}
CONTROL = {"id", "role", "duration", "narration", "scene", "transition", "chapter"}


def sh(cmd: list[str], **kw) -> None:
    subprocess.run(cmd, check=True, **kw)


def probe_duration(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         check=True, capture_output=True, text=True).stdout
    return float(out.strip())


class Film:
    def __init__(self, spec_path: Path):
        self.spec_path = spec_path.resolve()
        self.root = self.spec_path.parent
        self.spec = json.loads(self.spec_path.read_text(encoding="utf-8"))
        self.build = self.root / "build"
        (self.build / "sections").mkdir(parents=True, exist_ok=True)
        s = self.spec
        self.fmt = {"width": 1920, "height": 1080, "fps": 30, **s.get("format", {})}
        self.voice = {"spec": "am_michael:0.6,am_puck:0.4", "speed": 1.05, **s.get("voice", {})}
        self.music = {"bpm": 78, "key": "F", "seed": 7, "like": None, "db": -18, **s.get("music", {})}
        self.trans = {"type": "fade", "duration": 0.8, **s.get("transition", {})}
        self.lead = float(s.get("lead", 0.7))   # section start → first word
        self.tail = float(s.get("tail", 0.9))   # last word → start of outgoing transition
        self.sections = s["sections"]
        self.strict = bool(s.get("strict", False))  # true: fail instead of extending sections
        self._validate()

    # ------------------------------------------------------------------ validation
    def _validate(self) -> None:
        ids = [x["id"] for x in self.sections]
        if len(set(ids)) != len(ids):
            raise SystemExit("section ids must be unique")
        for x in self.sections:
            t = x.get("transition", self.trans["type"])
            if t not in SMOOTH:
                raise SystemExit(f"section {x['id']}: transition '{t}' not in smooth set {sorted(SMOOTH)}")
            if not x.get("narration"):
                print(f"warning: section {x['id']} has no narration")
        roles = [x.get("role") for x in self.sections]
        if roles[:3] != ["pain", "solution", "result"]:
            print(f"note: recommended story order is pain → solution → result (got {roles})")

    # ------------------------------------------------------------------ narration + timing
    def narrate(self) -> None:
        from tts_local import load, synth, voice_style  # lazy: only needed here

        k = load(HERE / "audio" / "models")
        voice = voice_style(k, self.voice["spec"])
        for x in self.sections:
            out = self.build / "sections" / x["id"]
            key = hashlib.sha1(json.dumps([x.get("narration"), self.voice], sort_keys=True).encode()).hexdigest()
            meta_path = out.with_suffix(".cues.json")
            if meta_path.exists() and json.loads(meta_path.read_text()).get("hash") == key:
                continue
            chunks, cues, t, sr = [], [], 0.0, 24000
            for line in x.get("narration", []):
                audio, sr = synth(k, line, voice, float(self.voice["speed"]))
                cues.append({"text": line, "start": round(t, 3), "end": round(t + len(audio) / sr, 3)})
                chunks += [audio, np.zeros(int(0.3 * sr), np.float32)]
                t += len(audio) / sr + 0.3
            wav = np.concatenate(chunks) if chunks else np.zeros(sr // 10, np.float32)
            wav = 0.89 * wav / max(1e-6, float(np.abs(wav).max()))
            sf.write(out.with_suffix(".wav"), wav, sr)
            speech = cues[-1]["end"] if cues else 0.0
            meta_path.write_text(json.dumps({"hash": key, "speech": speech, "cues": cues}, indent=2))
            print(f"narration {x['id']}: {speech:.2f}s, {len(cues)} cues")

    def plan_timing(self) -> dict:
        n, timeline, start = len(self.sections), [], 0.0
        for i, x in enumerate(self.sections):
            meta = json.loads((self.build / "sections" / f"{x['id']}.cues.json").read_text())
            d_out = float(self.trans["duration"]) if i < n - 1 else 0.0
            need = self.lead + meta["speech"] + self.tail + d_out
            target = float(x.get("duration", 10))
            length = round(max(target, need), 3)
            if length > target + 1e-3:
                over = need - target
                words = sum(len(l.split()) for l in x.get("narration", []))
                budget = int(words * (target - self.lead - self.tail - d_out) / max(meta["speech"], 0.1))
                msg = (f"section {x['id']}: narration needs {need:.1f}s (> {target:.0f}s by {over:.1f}s). "
                       f"Cut to ~{budget} words (now {words}) or raise duration.")
                if self.strict:
                    raise SystemExit("strict: " + msg)
                print("note: " + msg + f" Extended to {length}s.")
            timeline.append({"id": x["id"], "role": x.get("role"), "index": i, "start": round(start, 3),
                             "length": length, "transition_out": x.get("transition", self.trans["type"]) if d_out else None,
                             "transition_duration": d_out, "cues": meta["cues"],
                             "voice_at": round(start + self.lead, 3)})
            start += length - d_out
        total = round(timeline[-1]["start"] + timeline[-1]["length"], 3)
        plan = {"slug": self.spec.get("slug", self.root.name), "total": total, "format": self.fmt,
                "transition": self.trans, "lead": self.lead, "tail": self.tail, "sections": timeline}
        (self.build / "timeline.json").write_text(json.dumps(plan, indent=2))
        self._storyboard(plan)
        return plan

    def _storyboard(self, plan: dict) -> None:
        rows = [f"# Storyboard — {plan['slug']}", "",
                f"Total **{plan['total']:.2f}s** · {self.fmt['width']}×{self.fmt['height']} @ {self.fmt['fps']} fps · "
                f"transition `{self.trans['type']}` {self.trans['duration']}s · voice `{self.voice['spec']}` ×{self.voice['speed']}",
                "", "| Section | Film time | Beat | Narration (EN-US) | On screen |", "|---|---|---|---|---|"]
        for s, x in zip(plan["sections"], self.sections):
            shown = x.get("headline", "")
            rows.append(f"| **{s['id']}** ({s['role']}) | {s['start']:.2f}–{s['start'] + s['length']:.2f}s | — | — | "
                        f"eyebrow + headline: “{shown}” |")
            for j, c in enumerate(s["cues"]):
                t = s["voice_at"] + c["start"]
                rows.append(f"| | {t:.2f}s | {j} | {c['text']} | {self._screen_hint(x, j)} |")
            if s["transition_out"]:
                t0 = s["start"] + s["length"] - s["transition_duration"]
                rows.append(f"| | {t0:.2f}s | ↘ | — | `{s['transition_out']}` {s['transition_duration']}s into next section |")
        rows += ["", "Approve this table before rendering (`film.py <spec>` without `--plan`)."]
        (self.build / "storyboard.md").write_text("\n".join(rows) + "\n")

    @staticmethod
    def _screen_hint(x: dict, j: int) -> str:
        role = x.get("role")
        if j == 0:
            return "headline lands"
        if role == "pain":
            pts = x.get("points", [])
            return "metric counts up + drift chart draws" if j == 1 else (f"point: {pts[j - 2]}" if j - 2 < len(pts) else "hold")
        if role == "solution":
            st = x.get("steps", [])
            return f"step {j}: {st[j - 1]['title']}" if j - 1 < len(st) else "flow complete"
        if role == "result":
            ms = x.get("metrics", [])
            return f"metric: {ms[j - 1]['name']}" if j - 1 < len(ms) else "takeaway + method + source"
        return ""

    # ------------------------------------------------------------------ scenes + render
    def scene_html(self, s: dict, x: dict) -> str:
        if x.get("scene"):
            return (self.root / x["scene"]).read_text(encoding="utf-8")
        data = {k: v for k, v in x.items() if k not in CONTROL}
        data.update({
            "film": {**self.fmt, "duration": s["length"]}, "role": x.get("role", "pain"), "index": s["index"],
            "chapters": [y.get("chapter", DEFAULT_CHAPTERS.get(y.get("role"), y["id"])) for y in self.sections],
            "cues": s["cues"], "lead": self.lead,
            "transitionOut": s["transition_duration"],
            "transitionIn": self._prev_transition(s["index"]),
        })
        data.setdefault("eyebrow", DEFAULT_EYEBROW.get(x.get("role"), x["id"].upper()))
        data.setdefault("headline", "")
        tpl = (HERE / "sections" / "section.html").read_text(encoding="utf-8")
        marker = "/*__SECTION__*/"
        head, rest = tpl.split(marker, 1)
        # drop the default literal object that follows the marker (up to the first line ending in "};")
        end = rest.index("};\n") + 3
        return head + json.dumps(data, ensure_ascii=False) + ";\n" + rest[end:]

    def _prev_transition(self, index: int) -> float:
        return float(self.trans["duration"]) if index > 0 else 0.0

    def render_sections(self, plan: dict, only: set[str] | None) -> list[Path]:
        renderer = HERE / "render.mjs"
        outs = []
        for s, x in zip(plan["sections"], self.sections):
            html = self.scene_html(s, x)
            base = self.build / "sections" / s["id"]
            h = hashlib.sha1((html + renderer.read_text()).encode()).hexdigest()
            mp4, stamp = base.with_suffix(".mp4"), base.with_suffix(".hash")
            outs.append(mp4)
            fresh = mp4.exists() and stamp.exists() and stamp.read_text() == h
            if fresh and not (only and s["id"] in only):
                print(f"section {s['id']}: cached")
                continue
            if only and s["id"] not in only and mp4.exists():
                continue
            base.with_suffix(".html").write_text(html, encoding="utf-8")
            print(f"section {s['id']}: rendering {s['length']}s")
            sh(["node", str(renderer), str(base.with_suffix(".html")), str(mp4)])
            stamp.write_text(h)
        return outs

    def join(self, plan: dict, clips: list[Path]) -> Path:
        fps = self.fmt["fps"]
        inputs, chains, last, offset = [], [], "[s0]", 0.0
        for i, c in enumerate(clips):
            inputs += ["-i", str(c)]
            chains.append(f"[{i}:v]settb=AVTB,fps={fps},format=yuv420p[s{i}]")
        for i, s in enumerate(plan["sections"][:-1]):
            offset += s["length"] - s["transition_duration"]
            out = f"[x{i + 1}]"
            chains.append(f"{last}[s{i + 1}]xfade=transition={s['transition_out']}:"
                          f"duration={s['transition_duration']}:offset={offset:.4f}{out}")
            last = out
        video = self.build / "video.mp4"
        sh(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(chains), "-map", last,
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "slow", "-movflags", "+faststart", str(video)])
        print(f"video: {probe_duration(video):.2f}s (plan {plan['total']:.2f}s)")
        return video

    # ------------------------------------------------------------------ audio
    def narration_track(self, plan: dict) -> Path:
        sr = 24000
        track = np.zeros(int((plan["total"] + 0.5) * sr), np.float32)
        for s in plan["sections"]:
            wav, _ = sf.read(self.build / "sections" / f"{s['id']}.wav", dtype="float32")
            i = int(s["voice_at"] * sr)
            track[i:i + len(wav)] += wav[: len(track) - i]
        out = self.build / "narration.wav"
        sf.write(out, track, sr)
        return out

    def music_bed(self, plan: dict) -> Path:
        from lofi_bed import NOTE, SR, analyze_reference, compose

        m = self.music
        bpm, tonic, mode, cutoff = float(m["bpm"]), NOTE[m["key"]], "minor" if m.get("minor") else "major", float(m.get("cutoff", 6500))
        if m.get("like"):
            ref = analyze_reference(self.root / m["like"])
            bpm, tonic, mode, cutoff = ref["bpm"], ref["tonic"], ref["mode"], ref["cutoff"]
        audio, meta = compose(plan["total"] + 1, bpm, tonic, mode, cutoff, int(m["seed"]))
        out = self.build / "music.wav"
        sf.write(out, audio, SR)
        (self.build / "music.beats.json").write_text(json.dumps(meta, indent=2))
        return out

    def mix(self, video: Path, music: Path, narration: Path, plan: dict) -> Path:
        final = self.build / f"{plan['slug']}.mp4"
        env = {**os.environ, "VOICE_DELAY": "0", "MUSIC_DB": str(self.music["db"]), "FADE": "1.5"}
        sh(["bash", str(HERE / "audio" / "mix.sh"), str(video), str(music), str(narration), str(final)], env=env)
        return final

    def review(self, path: Path, name: str) -> None:
        sheet = self.build / f"{name}-contact.png"
        sh(["ffmpeg", "-y", "-loglevel", "error", "-i", str(path), "-vf",
            "fps=1,scale=480:-1,tile=6x6:padding=6:color=0x0A1624", "-frames:v", "1", str(sheet)])
        print(f"contact sheet: {sheet}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("spec", type=Path)
    ap.add_argument("--plan", action="store_true", help="narration + timeline + storyboard only")
    ap.add_argument("--only", help="comma-separated section ids to force re-render")
    ap.add_argument("--review", action="store_true", help="write contact sheets")
    ap.add_argument("--no-audio", action="store_true")
    a = ap.parse_args()
    for tool in ("ffmpeg", "ffprobe", "node"):
        if not shutil.which(tool):
            raise SystemExit(f"missing dependency: {tool}")

    film = Film(a.spec)
    film.narrate()
    plan = film.plan_timing()
    print(f"plan: {plan['total']:.2f}s → {film.build / 'storyboard.md'}")
    if a.plan:
        return
    clips = film.render_sections(plan, set(a.only.split(",")) if a.only else None)
    video = film.join(plan, clips)
    if a.no_audio:
        final = video
    else:
        final = film.mix(video, film.music_bed(plan), film.narration_track(plan), plan)
    if a.review:
        film.review(final, plan["slug"])
    print(f"done: {final}")


if __name__ == "__main__":
    main()
