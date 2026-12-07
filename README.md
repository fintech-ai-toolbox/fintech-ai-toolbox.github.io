# GitPress Studio

> **Open-source, Git-native Content Studio & Public Engineering Portfolio** built with **Next.js (App Router)**, **shadcn/ui**, **Tailwind CSS**, **`@octokit/rest`**, **`gray-matter`**, and **`libsodium`** — orchestrated & verified with **`riffter`**.

---

## Architecture: Dual-Mode + Git as the Database

1. **Public Portfolio (`src/app/(public)/`) + Admin Studio (`src/app/studio/`):**
   - Run locally via `npm run studio` (reads/writes `content/` directly on disk) or deploy with a GitHub Fine-Grained PAT + optional `GITPRESS_STUDIO_PASSPHRASE` protection so `/studio` lives inside your repository.
   - Customize metadata, projects, active channels, and default AI prompt tones in [`gitpress.config.ts`](./gitpress.config.ts).
2. **Git as the Database:**
   - Every article, LinkedIn post, X thread, and newsletter issue is a plain Markdown file with YAML frontmatter under `content/{blog,linkedin,x-twitter,newsletter}/`.
   - API keys & social publishing tokens are encrypted with **Web Crypto AES-GCM** in browser `localStorage` and can be synced directly to **GitHub Actions Secrets** with one click using **`libsodium`** sealed boxes (`crypto_box_seal`).
3. **Automated Cloud Publishing:**
   - [`.github/workflows/auto-publish.yml`](./.github/workflows/auto-publish.yml) runs hourly (`0 * * * *`), publishes any file with `status: approved` whose `publish_date` has passed, and commits updated `status: published` frontmatter back to Git.

---

## Core Screens

| Route | Screen | Capabilities |
| :--- | :--- | :--- |
| `/` & `/blog/[slug]` | **Public Portfolio** | Engineering writing feed & Markdown reader backed by `content/blog/` + project showcase from `gitpress.config.ts`. |
| `/studio` | **Content Pipeline & Review Drawer** | Format `Tabs`, search, status `Select`, `@tanstack/react-table` DataTable, and right-side Review `Sheet` with live char/thread counters, `Calendar` date picker, and **Approve & Commit to Git**. |
| `/studio/generate` | **Multi-Format AI Generator** | Paste notes, drag-and-drop `.md` files, or import a GitHub repo/commit URL; generate Blog, LinkedIn, X Thread (`---` delimited), and Newsletter variants simultaneously. |
| `/studio/calendar` | **Editorial Calendar** | Monthly schedule grid with clickable post cards and unscheduled backlog. |
| `/studio/integrations` | **Integrations & Token Vault** | GitHub repo connection, AI provider (`Gemini`, `OpenAI`, `Anthropic`, `Ollama Local`), LinkedIn / X / Bluesky / Mastodon / Buttondown vault, and **Sync Tokens to GitHub Secrets**. |

---

## Quick Start

```bash
npm install
npm run studio
```

Open:
- Public Portfolio: `http://localhost:3000`
- GitPress Studio: `http://localhost:3000/studio`

### Verification & Commands

```bash
npm run typecheck      # TypeScript strict check
npm run lint           # ESLint
npm test               # Vitest unit & integration suite
npm run build          # Next.js production build
npm run publish:dry-run # Dry-run scheduled publisher against content/
```

---

## Deterministic Verification with `riffter`

This repository is initialized with `riffter` (`.riffter/`), including the custom deterministic `gitpress-quality-gate` CLI_JSON plugin that verifies TypeScript, ESLint, Vitest, and Next.js production builds in a bounded loop with flight-recorder telemetry in `.riffter/logs/timeline.jsonl`.
