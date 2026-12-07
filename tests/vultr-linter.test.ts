import { describe, expect, it } from "vitest";
import { lintVultrDocument } from "../.agents/skills/vultr-creator-docs/scripts/lint_vultr_doc.mjs";

describe("vultr-creator-docs deterministic handbook linter", () => {
  it("flags handbook violations (first person, exclamation marks, non-neutral article prereqs, list syntax)", () => {
    const badDraft = `---
title: "Install PostgreSQL"
---

# How to Install PostgreSQL

Today, you'll learn how I install PostgreSQL on Ubuntu!

## Prerequisites

- A Vultr Ubuntu 24.04 instance

## install steps

1. Run update.
2. Run upgrade.
`;
    const report = lintVultrDocument(badDraft, { type: "article" });
    expect(report.passed).toBe(false);
    const rules = report.issues.map((i) => i.rule);
    expect(rules).toContain("VULTR-WORDCOUNT");
    expect(rules).toContain("VULTR-NO-EXCLAMATION");
    expect(rules).toContain("VULTR-SECOND-PERSON");
    expect(rules).toContain("VULTR-ARTICLE-NEUTRALITY");
    expect(rules).toContain("VULTR-UNORDERED-STAR");
    expect(rules).toContain("VULTR-ORDERED-ONE");
    expect(rules).toContain("VULTR-STRUCTURE-CONCLUSION");
  });

  it("passes a clean 1,500+ word Vultr-compliant guide with 100% word-count multiplier", () => {
    const fillerParagraph = Array.from(
      { length: 160 },
      () =>
        "Configure the database connection pool, verify container health metrics, and confirm network throughput across nodes."
    ).join(" ");

    const goodGuide = `# Deploy a Production PostgreSQL Stack on Vultr

PostgreSQL delivers transactional integrity for financial workloads. At the end of this guide, you have a hardened PostgreSQL deployment with automated backups.

## Prerequisites

* [Provision a Vultr Cloud Compute instance](https://docs.vultr.com/products/compute) running Ubuntu 24.04.
* Access the instance using Secure Shell (SSH) as a non-root user with sudo privileges.

## Install and Configure PostgreSQL

Prepare the host environment and configure database memory settings.

1. Update the system package index.

    \`\`\`console
    $ sudo apt update
    \`\`\`

1. Verify the active service state.

    \`\`\`console
    $ sudo systemctl status postgresql
    \`\`\`

${fillerParagraph}

## Conclusion

You deployed a hardened PostgreSQL environment ready for production workloads. Review the [Vultr Managed Databases documentation](https://docs.vultr.com/products/managed-database) for high-availability cluster options.
`;

    const report = lintVultrDocument(goodGuide, { type: "guide" });
    expect(report.passed).toBe(true);
    expect(report.errorCount).toBe(0);
    expect(report.wordCountMultiplier).toBe(1.0);
    expect(report.wordCount).toBeGreaterThanOrEqual(1500);
  });
});
