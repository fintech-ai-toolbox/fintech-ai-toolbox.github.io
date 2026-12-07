import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  buildExperimentContextForAI,
  buildExperimentPath,
  parseExperimentMarkdown,
  serializeExperimentMarkdown,
  validateExperimentPath,
} from "@/lib/experiments-model";
import {
  deleteLocalExperimentFile,
  listLocalExperiments,
  saveLocalExperimentFile,
} from "@/lib/local-fs";
import {
  parseContentMarkdown,
  serializeContentMarkdown,
} from "@/lib/content-model";
import { generateMultiFormatContent } from "@/lib/ai-generator";

const tempDirs: string[] = [];

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

describe("experiments, publications & monetization", () => {
  it("parses and round-trips experiment markdown with multiple monetization routes", () => {
    const expPath = buildExperimentPath("Financial Data Integration Lab");
    expect(expPath).toBe("content/experiments/financial-data-integration-lab.md");

    const serialized = serializeExperimentMarkdown(
      {
        title: "Financial Data Integration Lab",
        slug: "financial-data-integration-lab",
        publication: "developer-tools-integration",
        stage: "building",
        problem: "Syncing multi-source financial ledgers without silent schema drift",
        learning_goals: ["Incremental sync", "Schema evolution"],
        repo_url: "https://github.com/example/financial-lab",
        evidence: {
          reproducible_docker: true,
          automated_tests: true,
          benchmarks_recorded: false,
        },
        monetization: [
          {
            publisher: "Airbyte",
            program: "Write for the Community",
            product: "Airbyte",
            problem: "Financial data integration",
            deliverable: "Reproducible tutorial",
            exclusivity: "exclusive-article",
            compensation: "Per program terms",
            status: "pitch",
          },
          {
            publisher: "Direct",
            program: "Workshop",
            product: "Data Pipelines",
            problem: "Reconciliation",
            deliverable: "Hands-on workshop",
            exclusivity: "non-exclusive",
            compensation: "Consulting fee",
            status: "research",
          },
        ],
      },
      "## Architecture\nSynthetic feeds validated with automated tests."
    );

    const parsed = parseExperimentMarkdown(expPath, serialized);
    expect(parsed.frontmatter.publication).toBe("developer-tools-integration");
    expect(parsed.frontmatter.monetization).toHaveLength(2);
    expect(parsed.frontmatter.monetization[0].exclusivity).toBe("exclusive-article");
    expect(parsed.frontmatter.monetization[0].status).toBe("pitch");
    expect(parsed.frontmatter.evidence.reproducible_docker).toBe(true);
  });

  it("rejects experiment path traversal", () => {
    expect(() => validateExperimentPath("content/blog/wrong.md")).toThrow();
    expect(() => validateExperimentPath("../escape.md")).toThrow();
    expect(validateExperimentPath("content/experiments/demo.md")).toBe(
      "content/experiments/demo.md"
    );
  });

  it("performs real local-fs CRUD for experiments and generates publisher pitch + channels", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "gitpress-exp-"));
    tempDirs.push(dir);

    const saved = await saveLocalExperimentFile(
      "content/experiments/ledger-sync-lab.md",
      {
        title: "Ledger Sync Lab",
        slug: "ledger-sync-lab",
        publication: "financial-engineering",
        stage: "evidenced",
        problem: "Preventing duplicate settlement entries across retries",
        learning_goals: ["Idempotency keys", "Double-entry ledger"],
        repo_url: "https://github.com/example/ledger-sync-lab",
        evidence: {
          reproducible_docker: true,
          automated_tests: true,
          benchmarks_recorded: true,
        },
        monetization: [
          {
            publisher: "InfoQ",
            program: "Contributed Article",
            product: "Java & Fintech",
            problem: "Settlement idempotency",
            deliverable: "Architecture deep dive",
            exclusivity: "canonical-allowed",
            compensation: "Honorarium",
            status: "accepted",
          },
        ],
      },
      "Benchmark showed 0 duplicate postings across 10k retries.",
      dir
    );

    const list = await listLocalExperiments(dir);
    expect(list).toHaveLength(1);
    expect(list[0].frontmatter.title).toBe("Ledger Sync Lab");

    const aiContext = buildExperimentContextForAI(saved);
    expect(aiContext).toContain("Financial Engineering");
    expect(aiContext).toContain("InfoQ");

    const variants = await generateMultiFormatContent({
      sourceNotes: aiContext,
      projectName: saved.frontmatter.title,
      formats: ["blog", "linkedin", "x-twitter", "newsletter"],
      includePublisherPitch: true,
      provider: "gemini",
    });

    expect(variants).toHaveLength(5);
    const pitch = variants.find((v) => v.format === "publisher-pitch");
    expect(pitch?.body).toContain("Editorial Pitch:");

    await deleteLocalExperimentFile(saved.path, dir);
    expect(await listLocalExperiments(dir)).toHaveLength(0);
  });

  it("preserves publication, experiment_slug, and exclusivity on content items", () => {
    const md = serializeContentMarkdown(
      {
        title: "Anchor Tutorial",
        slug: "anchor-tutorial",
        format: "blog",
        publication: "financial-engineering",
        experiment_slug: "ledger-sync-lab",
        exclusivity: "exclusive-article",
        status: "draft",
        publish_date: "",
        source_project: "Ledger Sync Lab",
        tags: ["fintech"],
      },
      "Body text"
    );
    const parsed = parseContentMarkdown("content/blog/anchor-tutorial.md", md);
    expect(parsed.frontmatter.publication).toBe("financial-engineering");
    expect(parsed.frontmatter.experiment_slug).toBe("ledger-sync-lab");
    expect(parsed.frontmatter.exclusivity).toBe("exclusive-article");
  });
});
