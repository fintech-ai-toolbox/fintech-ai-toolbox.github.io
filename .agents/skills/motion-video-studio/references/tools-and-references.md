# Tools and references

## Render engines
| Tool | Use | Link |
|---|---|---|
| Plain HTML/SVG/Canvas + `window.seek(t)` | Default for benchmark films, charts, UI motion | [templates/scene.html](../templates/scene.html) |
| Playwright (Chromium headless) | Frame capture + real asset/screenshot collection | https://playwright.dev |
| FFmpeg | Encode, mux, frame extraction, contact sheets, loudnorm | https://ffmpeg.org |
| Remotion | React-based video; reuse FTB components; official agent skill `npx skills add remotion-dev/skills` | https://www.remotion.dev |
| HyperFrames | Code-to-video framework mentioned by AI4Next (similar idea to Remotion) | — |
| Diffusion Studio | Code-based video editing framework mentioned by AI4Next | — |
| Manim Community | Math/statistics explainers (3Blue1Brown style) | https://docs.manim.community |
| Motion Canvas | TypeScript timeline-based animation (alternative to Remotion) | https://motioncanvas.io |
| Three.js / React Three Fiber | Optional spatial visuals only (Opus is weak at heavy 3D) | https://threejs.org |

## Audio
| Tool | Use | Link |
|---|---|---|
| Kokoro-82M via kokoro-onnx | **Free** local TTS, Apache-2.0, EN-US voices (default narrator) | https://github.com/thewh1teagle/kokoro-onnx |
| Chatterbox | Free TTS with zero-shot cloning of your own voice (MIT) | https://github.com/resemble-ai/chatterbox |
| YouTube Audio Library | Free music for YouTube; reference for `lofi_bed.py --like` | https://studio.youtube.com (Audio Library) |
| ElevenLabs | Optional paid voiceover (TTS), sound effects | https://elevenlabs.io |
| Python + NumPy (+ SciPy) | Synthesize score and SFX in code | https://numpy.org |
| librosa | Beat tracking / onset verification → `beats.json` | https://librosa.org |
| pyloudnorm or ffmpeg `loudnorm` | −14 LUFS integration | https://github.com/csteinmetz1/pyloudnorm |

## Model / agent
- Claude Opus (effort **high**), via Claude Code or this repo's agent. Name the framework explicitly.
- Skills/rules files in the project folder, referenced with `@` in prompts.

## Style references
| Reference | What to borrow | Feasibility (per Science Based AI) |
|---|---|---|
| 3Blue1Brown (Grant Sanderson) | Math clarity, Manim | High |
| Neil Halloran | Cinematic data charts, camera moves along data | High |
| Data is Beautiful | Animated chart races | High |
| Kurzgesagt | Illustrated science | **Low** — too complex |
| whatships.com | Startup launch videos made with Claude | High (product films) |
| X/Twitter "Opus 5.5 animations", Pinterest (web styles) | Fresh references | Varies |

## Useful commands
```bash
# Reference frames every 0.5 s
ffmpeg -i refs/ref_video.mp4 -vf fps=2 refs/frames/f_%03d.png
# Contact sheet from a render (2 fps, 6 columns)
ffmpeg -i out/film.mp4 -vf "fps=2,scale=480:-1,tile=6x5" -frames:v 1 review/contact.png
# Measure loudness
ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:print_format=summary -f null -
# Mux video + audio
ffmpeg -i out/film.mp4 -i audio/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/final.mp4
# Vertical crop/pad from 16:9 master (prefer a native 9:16 layout when possible)
ffmpeg -i out/final.mp4 -vf "scale=1080:-2,pad=1080:1920:0:(oh-ih)/2:color=0x0A1624" out/final-vertical.mp4
# Manim preview / final
manim -pql scenes/benchmark_scene.py BenchmarkScene && manim -qh scenes/benchmark_scene.py BenchmarkScene
```

## Source videos
- Science Based AI — https://www.youtube.com/watch?v=H6lBZ7AfDDE
- AI4Next — https://www.youtube.com/watch?v=6dQYT8Eb_C8 · prompt pack: https://tools.ai4next.net/tutorials/claude-code-motion-graphics-tutorial-pro-product-videos-with-opus-5-5
- Tiltwave Studios — https://www.youtube.com/watch?v=uH3ujSSLHow
