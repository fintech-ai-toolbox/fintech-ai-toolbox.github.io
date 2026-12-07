import { describe, expect, it } from "vitest";
import {
  buildContentPath,
  computePlatformMetrics,
  parseContentMarkdown,
  serializeContentMarkdown,
  slugify,
  splitXThread,
  validateContentPath,
} from "@/lib/content-model";

describe("content-model", () => {
  it("parses and round-trips YAML frontmatter and Markdown body cleanly", () => {
    const raw = `---
title: "Rust Lexer"
slug: "rust-lexer"
format: "blog"
status: "approved"
publish_date: "2026-12-12T15:00:00Z"
source_project: "Rust Lexer Engine"
tags:
  - rust
  - compilers
---

# Rust Lexer

Zero-copy spans FTW.
`;
    const parsed = parseContentMarkdown("content/blog/rust-lexer.md", raw);
    expect(parsed.frontmatter.title).toBe("Rust Lexer");
    expect(parsed.frontmatter.format).toBe("blog");
    expect(parsed.frontmatter.status).toBe("approved");
    expect(parsed.frontmatter.tags).toEqual(["rust", "compilers"]);
    expect(parsed.body).toContain("Zero-copy spans FTW.");

    const serialized = serializeContentMarkdown(
      { ...parsed.frontmatter, status: "published" },
      parsed.body
    );
    const reparsed = parseContentMarkdown("content/blog/rust-lexer.md", serialized);
    expect(reparsed.frontmatter.status).toBe("published");
    expect(reparsed.frontmatter.title).toBe("Rust Lexer");
    expect(reparsed.body).toBe(parsed.body);
  });

  it("rejects path traversal and non-markdown paths", () => {
    expect(() => validateContentPath("../secret.md")).toThrow();
    expect(() => validateContentPath("src/app/page.tsx")).toThrow();
    expect(() => validateContentPath("content/blog/notes.txt")).toThrow();
    expect(validateContentPath("content/blog/hello.md")).toBe(
      "content/blog/hello.md"
    );
  });

  it("slugifies titles and builds standardized content paths", () => {
    expect(slugify("Hello, GitPress Studio!! 2026")).toBe(
      "hello-gitpress-studio-2026"
    );
    expect(buildContentPath("x-twitter", "Rust Lexer Thread")).toBe(
      "content/x-twitter/rust-lexer-thread.md"
    );
  });

  it("splits X threads on --- delimiters and detects 280-char overflows", () => {
    const okThread = "1/ First short tweet\n---\n2/ Second short tweet";
    expect(splitXThread(okThread)).toHaveLength(2);
    const okMetrics = computePlatformMetrics("x-twitter", okThread);
    expect(okMetrics.isOverLimit).toBe(false);
    expect(okMetrics.threadParts).toHaveLength(2);

    const longTweet = "1/ " + "a".repeat(285);
    const overMetrics = computePlatformMetrics("x-twitter", longTweet);
    expect(overMetrics.isOverLimit).toBe(true);
    expect(overMetrics.threadParts?.[0]?.overLimit).toBe(true);
  });

  it("enforces LinkedIn 3,000-character limit telemetry", () => {
    const within = computePlatformMetrics("linkedin", "Short engineering post");
    expect(within.limit).toBe(3000);
    expect(within.isOverLimit).toBe(false);

    const tooLong = computePlatformMetrics("linkedin", "x".repeat(3050));
    expect(tooLong.isOverLimit).toBe(true);
  });
});
