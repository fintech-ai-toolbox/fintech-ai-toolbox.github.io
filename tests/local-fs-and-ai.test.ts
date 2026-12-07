import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  deleteLocalContentFile,
  listLocalContent,
  saveLocalContentFile,
} from "@/lib/local-fs";
import {
  buildSystemPromptForFormat,
  generateMultiFormatContent,
} from "@/lib/ai-generator";
import { computePlatformMetrics } from "@/lib/content-model";

const tempDirs: string[] = [];

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

describe("local-fs adapter & multi-format generator", () => {
  it("performs real filesystem CRUD for content markdown files", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "gitpress-test-"));
    tempDirs.push(dir);

    const saved = await saveLocalContentFile(
      "content/linkedin/test-launch.md",
      {
        title: "Test Launch",
        slug: "test-launch",
        format: "linkedin",
        status: "draft",
        publish_date: "",
        source_project: "GitPress Studio",
        tags: ["launch", "git"],
      },
      "Launching GitPress Studio today!",
      dir
    );
    expect(saved.path).toBe("content/linkedin/test-launch.md");

    const listed = await listLocalContent(dir);
    expect(listed).toHaveLength(1);
    expect(listed[0].frontmatter.title).toBe("Test Launch");

    await deleteLocalContentFile(saved.path, dir);
    const afterDelete = await listLocalContent(dir);
    expect(afterDelete).toHaveLength(0);
  });

  it("generates all four formats simultaneously with valid X thread splitting", async () => {
    const promptX = buildSystemPromptForFormat("x-twitter");
    expect(promptX).toContain("---");
    expect(promptX).toContain("280");

    const variants = await generateMultiFormatContent({
      sourceNotes:
        "# Building a Zero-Copy Rust Lexer\n- Replaced String with byte-offset Span structs\n- Cut p99 latency from 41ms to 6ms\n- Enabled lossless syntax autofixes",
      projectName: "Rust Lexer Engine",
      formats: ["blog", "linkedin", "x-twitter", "newsletter"],
      provider: "gemini",
    });

    expect(variants).toHaveLength(4);
    const xVariant = variants.find((v) => v.format === "x-twitter");
    expect(xVariant).toBeDefined();
    expect(xVariant?.body).toContain("\n---\n");

    const metrics = computePlatformMetrics("x-twitter", xVariant!.body);
    expect(metrics.isOverLimit).toBe(false);
    expect((metrics.threadParts ?? []).length).toBeGreaterThanOrEqual(3);
  });
});
