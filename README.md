# Fintech AI Toolbox

<p align="left">
  <img src="./public/org-logo.png" alt="Fintech AI Toolbox Logo" width="84" />
</p>

> **Learn. Build. Document. Publish.**  
> Live GitHub Pages site: **[https://fintech-ai-toolbox.github.io/](https://fintech-ai-toolbox.github.io/)**  
> Engineering Lab, Thematic Publications & Open-Source Content Workspace under [`fintech-ai-toolbox`](https://github.com/fintech-ai-toolbox) — by **Jonatas Emidio**, powered by [**GitPress Studio**](https://github.com/jonatasemidio/gitpress-studio) (Apache 2.0).

---

## Thematic Publications

| Publication | Focus |
| :--- | :--- |
| **Financial Engineering** | Fintech, payments, double-entry ledgers, idempotency, reconciliation |
| **AI Engineering** | Financial AI agents, LLMs, RAG, HITL evaluation loops |
| **Java Production Engineering** | Java, Quarkus, Kafka, low-latency JVM performance |
| **Engineering & Optimization** | Benchmarks, static analysis, deterministic remediation, quality |
| **Developer Tools & Integration** | Airbyte, YugabyteDB, data pipelines, APIs & automation |

---

## Running Locally

```bash
npm install
npm run studio
```

- **Public Portfolio:** `http://localhost:3000`
- **Content Pipeline:** `http://localhost:3000/studio`
- **Experiments & Labs:** `http://localhost:3000/studio/experiments`
- **AI Generator:** `http://localhost:3000/studio/generate`
- **Integrations & Keys Vault:** `http://localhost:3000/studio/integrations`

For step-by-step setup of GitHub PAT, AI keys, LinkedIn, X, Bluesky, Mastodon, Buttondown, and GitHub Actions Secrets, see [`docs/INTEGRATIONS_GUIDE.md`](./docs/INTEGRATIONS_GUIDE.md).

---

## Syncing Platform Updates from Upstream (`gitpress-studio`)

This repository keeps `upstream` linked to [`jonatasemidio/gitpress-studio`](https://github.com/jonatasemidio/gitpress-studio):

```bash
git fetch upstream
git merge upstream/main
```

Your personal experiments and articles live inside `content/` and your profile lives in `gitpress.config.ts`.

---

## License

This repository uses separated licensing for **source code** and **original editorial content** (see [NOTICE](./NOTICE)):

- **Source Code & Infrastructure (`src/`, `scripts/`, configuration, and upstream [GitPress Studio](https://github.com/jonatasemidio/gitpress-studio) code):** licensed under the [**Apache License, Version 2.0**](./LICENSE).
- **Original Content (`content/`, original articles, posts, tutorials, diagrams, and original media):** licensed under [**Creative Commons Attribution 4.0 International (CC BY 4.0)**](./LICENSE-CONTENT) (see [`content/LICENSE`](./content/LICENSE)).
- **Third-Party Materials:** external links, quotes, trademarks, and third-party assets remain the property of their respective owners and are governed by their own licenses.
