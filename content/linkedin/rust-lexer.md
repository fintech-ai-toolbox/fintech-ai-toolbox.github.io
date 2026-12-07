---
title: "Rust Lexer — Zero-Copy Engineering Story"
slug: "rust-lexer"
format: "linkedin"
status: "review"
publish_date: "2026-12-13T13:30:00Z"
source_project: "Rust Lexer Engine"
tags:
  - rust
  - engineering
  - compilers
---

We cut our Rust lexer's p99 latency from 41.2 ms down to 6.4 ms without touching a single SIMD intrinsic.

The secret wasn't a clever bitmask trick—it was deleting heap allocations.

Early on, every token owned its own `String`. That felt clean until we profiled a 120KLOC repository and watched the allocator dominate 68% of CPU time.

Three lessons from switching to zero-copy `(TokenKind, Span)` pairs:

- Borrow the source buffer: byte offsets (`u32` start/end) shrink each token to 12 bytes and keep the hot loop inside L1 cache.
- Byte spans unlock surgical autofixes: you never lose original whitespace or formatting when rewriting code.
- Measure allocations before optimizing parsing logic: eliminating churn beat every algorithmic tweak we tried.

Full technical write-up with benchmarks and Rust structs is live on the blog.

What's the biggest latency win you've gotten simply by removing allocations?
