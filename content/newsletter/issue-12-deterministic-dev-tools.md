---
title: "Issue #12: Deterministic Dev Tools & Git-Native Publishing"
slug: "issue-12-deterministic-dev-tools"
format: "newsletter"
status: "approved"
publish_date: "2026-12-14T16:00:00Z"
source_project: "GitPress Studio"
tags:
  - newsletter
  - devtools
  - rust
---

Hey friends,

This week I've been thinking a lot about removing unnecessary infrastructure from solo engineering workflows.

## 1. Zero-Copy Lexing in Rust
By switching token storage from heap-allocated strings to 12-byte `(TokenKind, Span)` structs, p99 lexing across 120KLOC dropped from 41.2 ms to 6.4 ms.

## 2. GitPress Studio (Open Source)
I packaged my multi-channel writing pipeline into an open-source Next.js + shadcn/ui studio where Git is the only database and GitHub Actions handles scheduled cross-posting.

## One Takeaway for the Week
Before adding a new hosted service to your stack, ask whether a plain text file in Git plus a 40-line scheduled script gets you 95% of the value with zero lock-in.

Until next week,
Jonatas
