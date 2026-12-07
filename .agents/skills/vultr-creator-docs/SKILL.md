---
name: vultr-creator-docs
description: >-
  Workflow, payout optimization rules, editorial style guide, and deterministic
  Markdown linter for the Vultr Creator Program (Doc Assignments). Activate when
  selecting Vultr assignments, setting up a Vultr experiment in
  content/experiments/, structuring an Article or Guide, or auditing a draft
  against the official Vultr Creator's Handbook before submission.
---

# Vultr Creator Program — Doc Assignments Skill

Use this skill whenever working on a **Vultr Creator Program** documentation assignment inside `fintech-ai-toolbox`.

> **Critical Originality Rule (Vultr Handbook p. 3):**  
> Vultr **strictly rejects AI-generated articles**. The human author must run all commands, verify outputs, and write the original prose. Use this skill to **evaluate assignments, organize reproducible labs, check structure, and deterministically lint human-written drafts** against every Handbook rule so you never lose payout multipliers to formatting or style deductions.

---

## 1. Assignment Selection & Payout Optimization (Handbook pp. 4–5)

Vultr calculates final payout (paid via **PayPal**) using four multipliers:

```text
Final Payout = Complexity Slab × Assignment Type × Word Count × Editorial Quality
```

| Multiplier | Tiers | Target Rule |
| :--- | :--- | :--- |
| **Complexity Slab** | Basic (up to $400) · Intermediate (up to $600) · **Advanced (up to $800)** | Prioritize **Intermediate** or **Advanced** assignments aligned with `fintech-ai-toolbox` (AI/GPU, PostgreSQL, Docker/Kubernetes, Java/Backend, Cloud Networking). |
| **Assignment Type** | **New (`100%`)** · Update (`50%`) | Always prefer **New** assignments over updates. |
| **Word Count** | `< 750` (`50%`) · `750–1,500` (`80%`) · **`1,500+` (`100%`)** | Ensure full drafts exceed **1,500 words** (excluding frontmatter) with thorough prerequisites, explanations, and verification steps. |
| **Editorial Quality** | **High (`100%`)** · Medium (`75%`) · Low (`50%`) | Follow all Language & Markdown rules below and pass `lint_vultr_doc.mjs` with **0 errors**. |

---

## 2. GitPress Studio Integration Workflow

1. **Create Experiment Entry (`content/experiments/<slug>.md`):**
   - Set `stage: research` while selecting/claiming an assignment on [Vultr Doc Assignments](https://creators.vultrdevrel.com/doc-assignments).
   - Add a `monetization` entry with:
     - `publisher: "Vultr"`
     - `program: "Vultr Creator Program"`
     - `deliverable: "New Doc Assignment (Article | Guide)"`
     - `exclusivity: "exclusive-article"` *(never republish the full Vultr doc verbatim on your own blog; only share derivative LinkedIn/X summaries linking to the published Vultr Docs URL)*.
     - `status: "pitch"` → `"accepted"` → `"published"` → `"paid"`.
2. **Verify Real Commands First:**
   - Execute every command on a real Ubuntu/Linux environment or Vultr instance and capture real terminal outputs.
3. **Draft & Lint Before Submission:**
   - Keep working drafts in `content/blog/<slug>.md` with `status: draft` and `exclusivity: exclusive-article` (never set `status: approved`/`published` on your public portfolio for an exclusive Vultr piece).
   - Run the deterministic Handbook linter before submitting to Vultr:
     ```bash
     node .agents/skills/vultr-creator-docs/scripts/lint_vultr_doc.mjs content/blog/<slug>.md --type article
     # or for Vultr-specific product guides:
     node .agents/skills/vultr-creator-docs/scripts/lint_vultr_doc.mjs content/blog/<slug>.md --type guide
     ```

---

## 3. Article vs. Guide Rules (Handbook pp. 15–17)

Confirm whether the claimed assignment is an **Article** or a **Guide** before writing:

| Aspect | **Article** (`--type article`) | **Guide** (`--type guide`) |
| :--- | :--- | :--- |
| **Scope** | Cloud-agnostic general tech tutorial (e.g. *"How to Install [X] on [Y]"*) | Vultr-specific deployment, migration, or cross-product integration |
| **Prerequisites** | **Neutral / cloud-agnostic** — write `"An Ubuntu 24.04 machine"`, **NOT** `"A Vultr Ubuntu 24.04 instance"` | **Vultr-specific with product links** — write `"Provision a Vultr Kubernetes Engine (VKE) cluster"` linked to Vultr Docs |
| **Tooling** | Must work on any cloud provider | Centers on Vultr products (Compute, GPU, VKE, Managed Databases, Object Storage, etc.) |

---

## 4. Mandatory Language Rules (Handbook pp. 6–8)

1. **Second Person Only (`you`, `your`, `yours`):**
   - **Never** use `I`, `me`, `my`, `mine`.
   - **Never** use `we`, `us`, `our`, `ours` *unless referring to Vultr itself* (e.g. `"Choose our New York data center"`).
   - Use gender-neutral `they`/`their` if third-person is needed.
2. **Active Voice & Present Tense:**
   - Active: `"The system processes the data."` (Avoid passive except when the system performs a scheduled action or to avoid blaming the user).
   - Present tense: `"MySQL prompts you for the password."` (NOT `"MySQL will prompt..."`).
3. **Implied Subjects in Steps:**
   - Write `"Edit the configuration file."` (NOT `"You need to edit the configuration file."`).
4. **Outcome-Focused Framing:**
   - Write `"At the end of this article, you will have a working Kubernetes cluster."` (NOT `"Today, you'll learn how to install Kubernetes."`).
5. **Strong Action Statements:**
   - Avoid weak modifiers (`quite`, `very`, `extremely`) and weak openers (`There is`, `There are`, `There were`).
6. **Abbreviations, Dates & Punctuation:**
   - Expand abbreviations on first use with acronym in parentheses (`Secure Shell (SSH)`), then use the acronym consistently (`SSH`).
   - Use `a.m.` / `p.m.` with a space (`11:52 a.m.`); use `midnight` and `noon` instead of `12:00 a.m.` / `12:00 p.m.`.
   - **Zero exclamation marks (`!`).**
   - Always use the **Oxford comma** (`Linux, Windows, and macOS`).
   - Use one space after a period.

---

## 5. Mandatory Markdown & Structure Rules (Handbook pp. 7, 9–14, 18–19)

1. **Required Article Structure:**
   - `# Title` (clear, descriptive)
   - **Introduction** (2 paragraphs: P1 introduces tool/topic, P2 summarizes what the reader achieves)
   - `## Prerequisites` (bulleted with `* `)
   - `## Main Sections` (each `##` and `###` starts with a short summary explaining what the reader will do in that section)
   - `## Conclusion` (summarizes key outcomes and next steps)
2. **Headings:**
   - Use **Title Case** on all `##` and `###` headings (`## Configure the JupyterLab Server`).
   - Use `##` for main sections and `###` for subsections.
3. **Lists & Indentation:**
   - Ordered steps: use `1.` for **every** item (`1. Step one`, `1. Step two`) — Vultr auto-increments on render.
   - Unordered lists: use `* ` consistently (not `- `).
   - Nested code blocks, explanations, and images inside lists: indent by **4 spaces**.
4. **Code Blocks & Prompts:**
   - Use triple backticks with language lexer (`console`, `bash`, `yaml`, `java`, `python`, etc.).
   - Use ` ```console ` with `$ ` prefix for regular user commands.
   - Use **plain triple backticks (no language lexer)** for command output blocks.
   - Use single backticks for inline commands, paths, and identifiers.
5. **Callouts, Images & Links:**
   - Regular note: `> [!NOTE]` / Warning: `> [!WARNING]`.
   - Every image must have descriptive `alt` text (`![Descriptive Alt](url)`).
   - Every link must use descriptive anchor text (never raw URLs).
