---
title: "Git as a Content Database: Why We Built GitPress Studio"
slug: "git-as-content-database"
format: "blog"
status: "approved"
publish_date: "2026-12-12T15:00:00Z"
source_project: "GitPress Studio"
tags:
  - git
  - nextjs
  - open-source
summary: "Replacing fragile headless CMS subscriptions with plain Markdown, YAML frontmatter, and GitHub Actions scheduled publishing."
---

# Git as a Content Database: Why We Built GitPress Studio

Most solo engineers and developer advocates don't need a sprawling SaaS CMS with per-seat billing and proprietary JSON blobs. What we actually want is:

- Plain Markdown files living right next to our portfolio code
- Full version history, PR reviews, and `git blame` for every post
- A clean editorial UI for drafting, reviewing, and scheduling across Blog, LinkedIn, X, and Newsletters
- Zero-maintenance background publishing while our laptop is closed

## How Dual-Mode Publishing Works

1. **Author locally or in the browser:** Edit Markdown with live platform character counters and frontmatter metadata (`status`, `publish_date`, `tags`).
2. **Commit straight to Git:** Approving a post updates `status: approved` and pushes a commit via the GitHub Contents API.
3. **Sync tokens safely:** Social API keys are encrypted client-side with `libsodium` sealed boxes and stored directly in GitHub Actions Secrets.
4. **Auto-publish on schedule:** An hourly GitHub Actions cron workflow publishes due posts and flips their frontmatter to `status: published`.
