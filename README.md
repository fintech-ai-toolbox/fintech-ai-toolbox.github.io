# GitPress Studio

> **Learn. Build. Document. Publish. Earn.**  
> Open-source (**Apache 2.0**), Git-native **Learning & Content Business Platform** built with **Next.js (App Router)**, **shadcn/ui**, **Tailwind CSS**, **`@octokit/rest`**, **`gray-matter`**, and **`libsodium`** — verified deterministically with **`riffter`**.

---

## How to Use This Repository (Apache 2.0 Upstream Model)

`gitpress-studio` is the clean **Apache 2.0 upstream platform** containing only lightweight starter sample content in `content/` so you can test every feature immediately.

**Do not publish your personal blog directly inside upstream.** Instead:
1. **Fork or clone under your own project name** (e.g. `my-engineering-lab` or `your-name-blog`).
2. Customize [`gitpress.config.ts`](./gitpress.config.ts) with your author profile, thematic publications, and projects.
3. Replace the starter files inside `content/` with your own experiments and articles.
4. Follow the step-by-step [**Integrations & API Keys Setup Guide**](./docs/INTEGRATIONS_GUIDE.md) to configure GitHub, AI, and social publishing tokens.

---

## Core Architecture: Dual-Mode + Git as the Database

1. **Public Portfolio (`src/app/(public)/`) + Admin Studio (`src/app/studio/`):**
   - Run locally via `npm run studio` (direct read/write to local `content/`) or connect a Fine-Grained GitHub PAT + optional `GITPRESS_STUDIO_PASSPHRASE` guard to operate directly against your forked GitHub repository.
2. **Thematic Publications & Engineering Labs (`content/experiments/`):**
   - Organize work by durable domain tracks (`Financial Engineering`, `AI Engineering`, `Java Production Engineering`, `Engineering & Optimization`, `Developer Tools & Integration`) instead of one-off blogs.
   - Tie every study to a concrete market pain point, reproducible GitHub lab evidence (Docker Compose, tests, benchmarks), and **one or more Monetization Opportunities** (`Research → Pitch → Accepted → Published → Paid`) with explicit contract **exclusivity rules** (`exclusive-article`, `canonical-allowed`, `non-exclusive`).
3. **Encrypted Vault & Automated Cloud Publishing:**
   - Tokens are encrypted with Web Crypto **AES-GCM** in browser `localStorage` and synced to **GitHub Actions Secrets** in one click using **`libsodium`** sealed boxes (`crypto_box_seal`).
   - [`.github/workflows/auto-publish.yml`](./.github/workflows/auto-publish.yml) runs hourly (`0 * * * *`), publishes any approved content whose `publish_date` has passed, and commits updated `status: published` frontmatter back to Git.

---

## Core Screens

| Route | Screen | Capabilities |
| :--- | :--- | :--- |
| `/` & `/blog/[slug]` | **Public Portfolio** | Thematic publications grid, engineering writing feed, Markdown article reader, and featured labs configured in `gitpress.config.ts`. |
| `/studio` | **Content Pipeline & Review Drawer** | Format `Tabs`, publication & status filters, `@tanstack/react-table` DataTable, and right-side Review `Sheet` with exclusivity warnings, live char/thread counters, `Calendar` picker, and **Approve & Commit to Git**. |
| `/studio/experiments` | **Experiments & Monetization** | Manage `content/experiments/*.md` labs: market problem, learning goals, GitHub evidence checklist, multiple monetization routes (`Research → Paid`), exclusivity rules, and 1-click handoff to AI Generator. |
| `/studio/generate` | **Multi-Format AI Generator** | Load from an Experiment, paste raw notes, drop a `.md` file, or fetch a GitHub repo/commit URL; generate Blog, LinkedIn, X Thread (`---`), Newsletter, and **Publisher Pitch** simultaneously. |
| `/studio/calendar` | **Editorial Calendar** | Monthly schedule grid with clickable post cards and unscheduled backlog. |
| `/studio/integrations` | **Integrations & Token Vault** | Built-in **Keys & Setup Guide** drawer, GitHub repo + PAT tester, AI provider (`Gemini`, `OpenAI`, `Anthropic`, `Ollama Local`), LinkedIn / X / Bluesky / Mastodon / Buttondown vault, and **Sync Tokens to GitHub Secrets**. |

---

## Quick Start

```bash
npm install
npm run studio
```

Open:
- Public Portfolio: `http://localhost:3000`
- GitPress Studio: `http://localhost:3000/studio`
- Experiments & Monetization: `http://localhost:3000/studio/experiments`
- Integrations & Keys Setup: `http://localhost:3000/studio/integrations`

### Verification Commands

```bash
npm run typecheck       # TypeScript strict check
npm run lint            # ESLint
npm test                # Vitest unit & integration suite
npm run build           # Next.js production build
npm run publish:dry-run # Dry-run scheduled publisher against content/
```

---

## Documentation & License

- **Integrations & API Keys Setup Guide:** [`docs/INTEGRATIONS_GUIDE.md`](./docs/INTEGRATIONS_GUIDE.md)
- **Deterministic Verification (`riffter`):** `.riffter/` includes `gitpress-quality-gate` (TypeScript + ESLint + Vitest + Next.js build) and `riffty-ts` (Rust static analysis) with flight-recorder telemetry in `.riffter/logs/timeline.jsonl`.
- **License:** [Apache License 2.0](./LICENSE)
