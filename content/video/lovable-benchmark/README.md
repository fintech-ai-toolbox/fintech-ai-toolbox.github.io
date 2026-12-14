# Video — Riffty × Lovable: Deterministic Execution & Verifiable Evidence

[![Watch / Download lovable-benchmark.mp4](./poster.jpg)](https://github.com/fintech-ai-toolbox/fintech-ai-toolbox.github.io/raw/main/content/video/lovable-benchmark/lovable-benchmark.mp4)

<p align="left">
  <a href="https://github.com/fintech-ai-toolbox/fintech-ai-toolbox.github.io/raw/main/content/video/lovable-benchmark/lovable-benchmark.mp4">
    <img src="https://img.shields.io/badge/%E2%96%B6_Download_Video_(MP4)-2.2_MB-48B9A7?style=for-the-badge" alt="Download Video (MP4)" />
  </a>
  &nbsp;
  <a href="https://github.com/fintech-ai-toolbox/fintech-ai-toolbox.github.io/raw/main/content/video/lovable-benchmark/lovable-benchmark-report.pdf">
    <img src="https://img.shields.io/badge/%F0%9F%93%84_Download_PDF_Report-5_Pages-78BFCB?style=for-the-badge" alt="Download PDF Report" />
  </a>
</p>

| Field | Value |
|---|---|
| File | [lovable-benchmark.mp4](./lovable-benchmark.mp4) · 46.4 s · 1920×1080 · 30 fps · H.264 + AAC |
| Structure | The risk (16 s) → Why this approach (18 s) → The proof (14 s), 0.8 s cross-fades + synced captions |
| Narration | EN-US, Kokoro-82M local TTS (`am_liam:0.50,am_puck:0.35,am_echo:0.15`, ×1.12, continuous section prosody + YouTube Shorts mic EQ) |
| Music | Original procedural lo-fi focus bed, 78 BPM, F major (no samples, no attribution required) |
| Loudness | −15.0 LUFS integrated, −0.9 dBTP |
| Generated | 2026-12-13 |

## Empirical data on screen (all real, no synthetic curves)
All numbers come from `riffty 0.4.2` benchmark runs on pinned Lovable commits (`RIFFTY_LOVABLE_BENCHMARK_AND_VALUE_ASSESSMENT.md`):
- **Target commits:** `lovablelabs/oj@937edd88`, `lovablelabs/wide-event@bc5a38fe`, `lovablelabs/mcp@d999d198`.
- **OJ scan:** `2,234` JS/TS files scanned in `1,840 ms` (`0` Node.js processes); `360` non-golden source/test diagnostics (`266` await-in-loop, `62` float-promise, `17` clone, `7` dup-await, `5` typeof-null, `3` mutate-arg — plotted as cumulative `[3, 8, 15, 32, 94, 360]`).
- **OJ safe remediation (`--fix` on 342 files):** `16` safe byte-offset fixes applied; warm 2nd-pass latency dropped from `178 ms` to `58 ms` (`3.07×` faster, `0` edits); `338/338` non-cargo unit tests passed after `--fix` (`0` regressions).
- **MCP contract audit:** live documentation-vs-schema drift detected at `HEAD` (`README.md:203` & `CONNECTORS.md` vs `commands/*.md` & `CLAUDE.md`).
- **Wide-event synergy:** maps `wide-event` JSONL telemetry (`duration_ns`, `trace_id`, `fields`) into `riffty efficiency analyze`.

## Remotion version (React design system) — for comparison

**All format samples (wide 16:9 · vertical 9:16 · feed 4:5): [formats/](./formats/README.md)**

[![Watch / Download the Remotion wide version](./poster-remotion.jpg)](https://github.com/fintech-ai-toolbox/fintech-ai-toolbox.github.io/raw/main/content/video/lovable-benchmark/formats/lovable-benchmark-wide.mp4)

<p align="left">
  <a href="https://github.com/fintech-ai-toolbox/fintech-ai-toolbox.github.io/raw/main/content/video/lovable-benchmark/formats/lovable-benchmark-wide.mp4">
    <img src="https://img.shields.io/badge/%E2%96%B6_Wide_16:9-5.3_MB-7298C9?style=for-the-badge" alt="Wide" />
  </a>
  &nbsp;
  <a href="https://github.com/fintech-ai-toolbox/fintech-ai-toolbox.github.io/raw/main/content/video/lovable-benchmark/formats/lovable-benchmark-vertical.mp4">
    <img src="https://img.shields.io/badge/%E2%96%B6_Vertical_9:16-4.8_MB-48B9A7?style=for-the-badge" alt="Vertical" />
  </a>
  &nbsp;
  <a href="https://github.com/fintech-ai-toolbox/fintech-ai-toolbox.github.io/raw/main/content/video/lovable-benchmark/formats/lovable-benchmark-feed.mp4">
    <img src="https://img.shields.io/badge/%E2%96%B6_Feed_4:5-4.4_MB-78BFCB?style=for-the-badge" alt="Feed" />
  </a>
</p>

| | HTML + Playwright (above) | Remotion + React design system |
|---|---|---|
| Chrome (brand, chapter rail, captions) | Re-drawn per section, joined with `xfade` | Rendered once, persistent across sections |
| Pain visual | Trend curve | Real per-rule breakdown (266 / 62 / 17 / 7 / 5 / 3) |
| Approach visual | Static step cards | Interactive: cursor clicks each step, terminal prints the real commands & outputs |
| Captions | Line-level | Word-level highlight synced to narration |
| Content gate | — | `vitest` blocks any on-screen number not found in the report |
| Render time (46.4 s film) | ~2 min | ~33 s (parallel) |

> [!NOTE]
> The content gate caught that the HTML version's Pain trend curve used cumulative values (15, 94) that are not in the report. The Remotion version replaces it with the report's real per-rule breakdown.

## Files
- [lovable-benchmark-report.pdf](./lovable-benchmark-report.pdf) — **Styled 5-page PDF report** (FTB visual identity, PO/C-level pitch + charts + Architect/Engineer/Security/SRE details)
- [REPORT.md](./REPORT.md) — **Full executive & technical report** (Markdown + Mermaid graphs)
- [themes/README.md](./themes/README.md) — **20 Design System CSS Theme Samples** rendered via `ftb-studio`
- [FTB_STUDIO_PRODUCTIZATION_BOARD_REPORT.md](../../../docs/FTB_STUDIO_PRODUCTIZATION_BOARD_REPORT.md) — **Riffty Executive Review Board Report** (`ftb-studio` productization & market assessment)
- [film.json](./film.json) — storyboard source (copy, data, narration)
- [storyboard.md](./storyboard.md) — approved beat table (narration ↔ on-screen events)
- [timeline.json](./timeline.json) — exact section/cue timing
- [contact-sheet.png](./contact-sheet.png) — 1 frame per second review sheet
- [transitions.png](./transitions.png) — frames around both section boundaries (exit → enter, no overlap)

Built with the Fintech AI Toolbox motion toolkit (private repository `fintech-ai-toolbox/ftb-motion-studio`).
