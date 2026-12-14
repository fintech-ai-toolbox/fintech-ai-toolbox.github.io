# Riffty Executive Review Board Report — `ftb-studio` Productization & Market Assessment

**Review ID:** `board-ftb-studio-productization-001`  
**Scope:** `product-strategy` & `distribution-architecture`  
**Context Hash:** `sha256:61310b5e543e018ea495ab7fd9d5944e5a3ab79f2e177754ccce29c6d24d344a`  
**Protocol:** `riffty-reviewer-board` (Layer 2 — 9 Independent C-Level Specialists + Evidence & Consistency Validator + CEO Orchestrator)  
**Final Executive Decision:** **`APPROVE_WITH_CONDITIONS`** — **Executive Score: `6 / 10`** *(Non-average decision; arithmetic mean: `6.11`)*

---

## 1. Executive Summary (CEO Synthesis)

The **Riffty Executive Review Board** evaluated transforming `ftb-studio` (1.7 MB Rust binary, `tiny-skia` + `fontdue`, 20 WCAG-verified CSS themes, 37.74s parallel 3-format render) into an easily installable application for data professionals (data analysts, ML engineers, quants, BI/consulting teams, and DevRel).

**Core Verdict:**  
1. **Is there a market?** **Yes — in high-trust, evidence-sensitive B2B niches**, specifically **Technical/AI Consultancies** (replacing manual client audit decks & agency videos), **DevTool DevRel teams** (CI-driven release & benchmark briefings), and **Regulated Fintech/Quant Reporting**. There is **weak standalone ROI** in competing horizontally against Canva/Loom/PowerPoint for solo consumer users.
2. **How to make it easily installable for data people?** Distribute one unified Rust core (`ftb-core`) across **three zero-friction surfaces**:
   - **Python / Jupyter native (`pip install ftb-studio` / `uvx ftb-studio`):** via `PyO3`/`maturin` (`ftb.render(df)`), meeting data practitioners where they already work.
   - **Zero-config CLI (`brew install` / `winget` / `Scoop`):** eliminating external Python venvs, `PATH`-dependent `ffmpeg`, and split Node/Remotion gates.
   - **Signed Desktop App (Tauri v2 `.dmg` / `.msi` / `.AppImage`):** drag-and-drop CSV/Parquet/DuckDB previewer, live scrubber, and 1-click multi-format Video + PDF bundle export for non-CLI analysts.
3. **Why `6 / 10` (`APPROVE_WITH_CONDITIONS`) instead of unconditional approval?** Four independent executives (`COO: 4`, `CISO: 5`, `CDO: 6`, `CRO: 6`) flagged **hard operational, security, data-lineage, and commercial-boundary gaps** that must be closed before external release.

---

## 2. Executive Board Scorecard (Blind Round 1 — Preserved Verbatim)

| # | Executive | Score | Confidence | Verdict | Primary Finding |
| :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | **CTO** | 7 / 10 | 0.86 | `APPROVE_WITH_CONDITIONS` | Strong 1.7 MB Rust core; must replace Python TTS with Rust `ort`, abstract `h264_videotoolbox` for Win/Linux, and port TS gates to Rust. |
| 2 | **CISO** | 5 / 10 | 0.78 | `APPROVE_WITH_CONDITIONS` | External Python/`ffmpeg` breaks hermeticity; sensitive financial CSVs require strict zero-egress, `0700` temp cleanup, and signed/notarized installers. |
| 3 | **CPO** | 7 / 10 | 0.86 | `APPROVE_WITH_CONDITIONS` | Needs unified `--format pdf`/`bundle`, flexible analytical archetypes beyond `pain/solution/result`, `Report.from_dataframe(df)`, and interactive previewer. |
| 4 | **CFO** | 6 / 10 | 0.64 | `APPROVE_WITH_CONDITIONS` | Local-first unit economics yield 85–95% gross margin, but 350 MB runtime sidecars inflate support TCO; target B2B team/CI licenses, not low-ARPU solo users. |
| 5 | **COO** | 4 / 10 | 0.90 | `APPROVE_WITH_CONDITIONS` | Not yet ops-ready for non-Rust users: POSIX-only paths, unbundled themes, silent music-only fallback when Python venv misses, and raw `.unwrap()` panics. |
| 6 | **CMO** | 7 / 10 | 0.78 | `APPROVE_WITH_CONDITIONS` | Strong wedge as *"CI/CD for Verified Data Storytelling"*; must decouple FTB brand lock-in from `BrandBar` and unify PDF + fact-checks before launch. |
| 7 | **CSO** | 7 / 10 | 0.84 | `APPROVE_WITH_CONDITIONS` | Strong Riffty + FTB + GitPress flywheel; do not dilute Riffty's core Stage 0–3 focus with a standalone SaaS before proving external pull. |
| 8 | **CRO** | 6 / 10 | 0.78 | `APPROVE_WITH_CONDITIONS` | Clear willingness to pay in Consultancies & DevRel; must define OSS vs. Paid Team/Enterprise boundary to avoid self-cannibalization. |
| 9 | **CDO** | 6 / 10 | 0.88 | `APPROVE_WITH_CONDITIONS` | Split-brain fact gates (TS vs Rust); replace bag-of-numbers Markdown regex with typed `cell -> query -> chart -> narration` lineage + CSV/Parquet/DuckDB connectors. |

### Evidence & Consistency Validator Findings
- **Schema & Completeness:** 9/9 executives returned valid `specialist-review.v1` JSON with identical `context_hash` (`0` incomplete agents).
- **Convergent Cross-Executive Risks Detected:**
  1. **Runtime Dependency Gap (`CTO`, `COO`, `CISO`, `CFO`, `CPO`):** External `ffmpeg` + Python `kokoro-onnx` venv (~350–400 MB) + Node/Remotion gates contradict "single-binary zero-dependency" external marketing.
  2. **Split-Brain Verification (`CDO`, `CSO`, `CTO`, `CMO`):** Fact-traceability (`factExtractor.ts`, `wordsToNumbers.ts`) and PDF rendering (`render_pdf.mjs`) live outside the Rust binary.
  3. **Brand Coupling (`CMO`, `CRO`, `CSO`):** `BrandBar` and `DESIGN_SYSTEM_SPEC.md` hardcode Fintech AI Toolbox identity, blocking white-label agency/enterprise adoption.

---

## 3. Target Market & Commercial Strategy

### Ideal Customer Profiles (Ranked by Urgency & Willingness to Pay)
1. **Technical & AI Consultancies (Beachhead #1):** Deliver client audit readouts, benchmark comparisons, and executive PDFs; replace `$3k–$8k` manual agency production with a 38-second deterministic pipeline. Target ACV: `$1,500–$3,000/yr` agency pack or `$99–$249/seat/mo`.
2. **Developer Tool & AI Infra DevRel Teams (Beachhead #2):** Regenerate release/benchmark videos across 16:9, 9:16, and 4:5 automatically in GitHub Actions whenever benchmark numbers update. Target: `$79–$299/mo` team tier.
3. **Regulated Fintech, Quant & BI Teams (Enterprise Expansion):** Require air-gapped zero-egress execution, cryptographic provenance (`dataset_sha256` → chart → narration), and board-ready PDF tearsheets. Target ACV: `$15k–$40k/yr` Enterprise Governance.

### Open-Core vs. Paid Boundary (Preventing Cannibalization)
- **OSS / Free Core (Apache-2.0):** Local CLI rendering, 3–5 starter themes, basic `film.json` schema, and single-brand watermarked/attributed output (`Verified by ftb-studio`).
- **Pro / Team / Enterprise (Paid):** White-label brand removal (`BrandBar` custom logos/fonts), unlimited custom CSS Brand Kits, CSV/Parquet/DuckDB/Jupyter connectors with cryptographic `render-provenance.json`, headless Linux CI GitHub Action runners, and Tauri desktop batch export.

---

## 4. Recommended Feature Roadmap for Data Professionals

### Phase 1 — Hermetic Single-Binary Foundation (P0 Blockers)
1. **Eliminate Python & External `PATH` Dependencies (`CTO`, `COO`, `CISO`):**
   - Port Kokoro-82M inference to native Rust (`ort` crate) with SHA-256-verified on-demand model caching in OS-standard app-data directories (`Library/Application Support`, `%LOCALAPPDATA%`, `$XDG_DATA_HOME`), failing loudly unless `--no-narration` is passed.
   - Add an `EncoderBackend` trait abstracting OS hardware encoders (`h264_videotoolbox`, `NVENC`, `MediaFoundation`, `VAAPI`) with a clean `libx264`/software fallback and bundled vetted `ffmpeg` sidecar for DMG/MSI/AppImage.
   - Embed the 20 built-in CSS themes via `include_str!` and replace all `.unwrap()`/`.expect()` calls with structured error codes + `ftb-studio doctor`.
2. **Unify Fact-Traceability & PDF Export Inside `ftb-studio` (`CDO`, `CPO`, `CMO`, `CSO`):**
   - Port `factExtractor` and `wordsToNumbers` into Rust (`ftb-studio verify` / mandatory `render` gate) with zero silent skips.
   - Add `--format pdf` and `--format bundle` (MP4s + PDF + SRT/VTT + `render-provenance.json` + `SHA256SUMS.txt`).
3. **White-Label `BrandBar` & Security Hardening (`CISO`, `CMO`, `CRO`):**
   - Parameterize workspace logo, title, and footer in `film.json`/theme CSS; enforce zero-egress offline default, `0700` ephemeral temp dirs with guaranteed cleanup, and signed/notarized releases (macOS Developer ID, Windows Authenticode, Linux Sigstore + SBOM).

### Phase 2 — Data-Native Workflows & Packaging (P1)
1. **Python Wheel & Notebook Integration (`pip install ftb-studio` via `maturin`):**
   - `ftb.render(df, template="ftb-light")` for Pandas, Polars, DuckDB, and Jupyter `.ipynb` notebooks.
2. **Typed Data Ingestion & Lineage (`CDO`):**
   - Read-only CSV, Parquet, SQLite, and DuckDB connectors with `LineageBinding` (`source_sha256` → `query/cell_ref` → `transform` → `chart_slot` → `narration_claim`), replacing untyped Markdown regex matching.
3. **Analytical Narrative Archetypes (`CPO`, `CMO`, `CRO`):**
   - Add templates beyond `pain/solution/result`: **Quant Backtest Tearsheet**, **ML Eval & Benchmark Leaderboard**, **Weekly KPI Digest**, and **Incident Postmortem Brief**, exposing `LineChart`, `ProgressRing`, `Sparkline`, waterfall bridges, and financial tables.

### Phase 3 — Desktop App & Ecosystem Flywheel (P2)
1. **Tauri v2 Desktop App (`.dmg`, `.msi`, `.AppImage`):**
   - Drag-and-drop CSV/Parquet/DuckDB ingestion, live `tiny-skia` frame scrubbing, real-time WCAG theme switcher, and 1-click multi-format Video + PDF bundle export.
2. **Riffty + GitPress Flywheel (`CSO`):**
   - Keep `ftb-studio` aligned as the **Verified Evidence Reporting** engine for Riffty Enterprise and GitPress Studio while running 10–15 WTP discovery interviews with Consultancies and DevRel teams before expanding standalone SaaS infrastructure.

---

## 5. Mandatory Conditions for External GA Release

1. **Zero external Python/Node runtime required** on user machines; `ffmpeg` either bundled/managed or abstracted behind `EncoderBackend` with hardware-to-software fallback.
2. **Fact-traceability & typed lineage gates** execute natively inside `ftb-studio` (fail-closed, never silently skipped) with CSV/Parquet/DuckDB support.
3. **Unified `--format pdf` / `bundle`** sharing the exact same spec, CSS theme, and WCAG gates.
4. **Zero-egress offline guarantee**, `0700` temp isolation, parser fuzzing/`cargo-deny`, and fully signed/notarized installers across macOS, Windows, and Linux.
5. **Clear OSS vs. Paid Team/Enterprise boundary** + white-label `BrandBar` + at least 5 validated B2B WTP commitments before building full SaaS/Desktop commercial infrastructure.
