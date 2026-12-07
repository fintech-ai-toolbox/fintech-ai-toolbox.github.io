---
title: "Rust Lexer Thread"
slug: "rust-lexer"
format: "x-twitter"
status: "draft"
publish_date: ""
source_project: "Rust Lexer Engine"
tags:
  - rust
  - compilers
---

1/ We cut our Rust lexer latency by 6.4x (41.2 ms -> 6.4 ms on 120KLOC) without writing a single line of SIMD.

Here is the exact data-layout change that made it happen:
---
2/ Problem: storing `String` inside every `Token` turned lexical analysis into an allocator benchmark.

68% of CPU cycles were spent allocating tiny identifier strings that were discarded milliseconds later.
---
3/ Fix: store `(TokenKind, Span { start: u32, end: u32 })` and slice `&source[span.start..span.end]` on demand.

Every token drops to 12 bytes and streams straight through L1 cache.
---
4/ Bonus: exact byte offsets make incremental reparsing and surgical code auto-fixes trivial.

Read the full breakdown + code snippets on the blog: https://github.com/jonatasemidio/gitpress-studio
