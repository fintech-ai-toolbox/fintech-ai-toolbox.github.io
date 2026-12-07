#!/usr/bin/env node
/**
 * Deterministic Vultr Creator's Handbook Linter
 * Audits a Markdown draft against official Vultr Docs language, Markdown,
 * word-count multiplier, and Article-vs-Guide rules.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const MINOR_TITLE_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "but",
  "or",
  "nor",
  "for",
  "of",
  "in",
  "on",
  "to",
  "with",
  "by",
  "at",
  "from",
  "as",
  "into",
  "via",
]);

function stripCodeBlocksAndInline(markdown) {
  const withoutFenced = markdown.replace(/```[\s\S]*?```/g, "");
  return withoutFenced.replace(/`[^`]+`/g, "");
}

function isLikelyTitleCase(headingText) {
  const words = headingText
    .replace(/[`'"().,:?!]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    if (/^[0-9]/.test(w) || /^[A-Z0-9_-]+$/.test(w)) continue;
    // Allow technical mixed-case brand names like macOS, iOS, gRPC, pgvector, vLLM
    if (/[A-Z]/.test(w.slice(1))) continue;
    const lower = w.toLowerCase();
    if (i > 0 && MINOR_TITLE_WORDS.has(lower)) continue;
    if (w[0] !== w[0].toUpperCase()) {
      return false;
    }
  }
  return true;
}

export function lintVultrDocument(rawMarkdown, options = {}) {
  const docType = options.type === "guide" ? "guide" : "article";
  const parsed = matter(rawMarkdown);
  const body = parsed.content.replace(/\r\n/g, "\n");
  const proseOnly = stripCodeBlocksAndInline(body);

  const words = proseOnly.trim()
    ? proseOnly.trim().split(/\s+/).filter(Boolean).length
    : 0;

  let wordCountMultiplier = 1.0;
  if (words < 750) wordCountMultiplier = 0.5;
  else if (words < 1500) wordCountMultiplier = 0.8;

  const issues = [];
  const add = (rule, severity, message, line) => {
    issues.push({ rule, severity, message, ...(line ? { line } : {}) });
  };

  if (words < 750) {
    add(
      "VULTR-WORDCOUNT",
      "ERROR",
      `Word count is ${words} (< 750 words = 50% payout penalty). Target 1,500+ words for 100% payout.`
    );
  } else if (words < 1500) {
    add(
      "VULTR-WORDCOUNT",
      "WARNING",
      `Word count is ${words} (750-1,500 words = 80% payout tier). Reach 1,500+ words for 100% payout.`
    );
  }

  const lines = body.split("\n");
  let inCodeBlock = false;
  let inPrerequisites = false;
  let hasPrerequisites = false;
  let hasConclusion = false;
  let prereqHasVultrMention = false;
  let prereqHasVultrLink = false;

  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineNum = idx + 1;
    const line = lines[idx];
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        const lang = trimmed.slice(3).trim();
        if (lang === "console") {
          const nextLine = lines[idx + 1]?.trim() ?? "";
          if (nextLine && !nextLine.startsWith("$ ") && !nextLine.startsWith("#")) {
            add(
              "VULTR-CONSOLE-PROMPT",
              "WARNING",
              "Console command blocks should prefix regular user commands with `$ `.",
              lineNum + 1
            );
          }
        }
      } else {
        inCodeBlock = false;
      }
      continue;
    }

    if (inCodeBlock) continue;

    // Track sections
    const headingMatch = line.match(/^(#{2,3})\s+(.+)$/);
    if (headingMatch) {
      const headingText = headingMatch[2].trim();
      const lowerHeading = headingText.toLowerCase();
      if (lowerHeading === "prerequisites") {
        hasPrerequisites = true;
        inPrerequisites = true;
      } else {
        inPrerequisites = false;
      }
      if (lowerHeading === "conclusion") {
        hasConclusion = true;
      }
      if (!isLikelyTitleCase(headingText)) {
        add(
          "VULTR-TITLE-CASE",
          "WARNING",
          `Heading should use Title Case: "${headingText}"`,
          lineNum
        );
      }
      continue;
    }

    if (inPrerequisites) {
      if (/\bvultr\b/i.test(line)) prereqHasVultrMention = true;
      if (/\[[^\]]+\]\(https?:\/\/[^)]*vultr\.com[^)]*\)/i.test(line)) {
        prereqHasVultrLink = true;
      }
    }

    // Remove inline code & callout syntax for prose checks
    const cleanLine = line
      .replace(/`[^`]+`/g, "")
      .replace(/^>\s*\[!(NOTE|WARNING)\]/i, "");

    // Exclamation marks
    if (cleanLine.includes("!")) {
      const withoutImages = cleanLine.replace(/!\[[^\]]*\]\([^)]+\)/g, "");
      if (withoutImages.includes("!")) {
        add(
          "VULTR-NO-EXCLAMATION",
          "ERROR",
          "Avoid exclamation marks (!) in Vultr documentation.",
          lineNum
        );
      }
    }

    // First-person singular pronouns
    if (/\b(I|I'm|I've|I'll|me|my|mine)\b/.test(cleanLine)) {
      add(
        "VULTR-SECOND-PERSON",
        "ERROR",
        "Avoid first-person singular pronouns (I, me, my, mine); write in second person (you, your).",
        lineNum
      );
    }

    // First-person plural pronouns (warn — allowed only when referring to Vultr)
    if (/\b(we|we're|we've|we'll|us|our|ours)\b/i.test(cleanLine)) {
      add(
        "VULTR-FIRST-PLURAL",
        "WARNING",
        "Avoid first-person plural (we, us, our) unless explicitly referring to Vultr.",
        lineNum
      );
    }

    // Outcome-focused / weak phrases
    if (/\b(you(?:'ll| will) learn|quite|very|extremely)\b/i.test(cleanLine)) {
      add(
        "VULTR-STRONG-LANGUAGE",
        "WARNING",
        "Avoid weak modifiers (quite, very, extremely) or learning-focused phrasing ('you will learn'). Focus on outcomes.",
        lineNum
      );
    }

    if (/^\s*There\s+(is|are|were)\b/i.test(cleanLine)) {
      add(
        "VULTR-WEAK-OPENER",
        "WARNING",
        "Avoid starting sentences with 'There is / There are / There were'; use strong active verbs.",
        lineNum
      );
    }

    // Unordered list marker: Vultr requires `* `
    if (/^\s*-\s+/.test(line)) {
      add(
        "VULTR-UNORDERED-STAR",
        "WARNING",
        "Use `* ` consistently instead of `- ` for unordered lists.",
        lineNum
      );
    }

    // Ordered list marker: Vultr requires `1.` for every step
    if (/^\s*[2-9]\d*\.\s+/.test(line)) {
      add(
        "VULTR-ORDERED-ONE",
        "WARNING",
        "Use `1.` for every step in ordered lists (Vultr auto-increments on render).",
        lineNum
      );
    }

    // Raw bare URLs outside links
    const withoutMdLinks = cleanLine.replace(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g, "");
    if (/https?:\/\/\S+/.test(withoutMdLinks)) {
      add(
        "VULTR-LINK-ANCHOR",
        "WARNING",
        "Use descriptive Markdown anchor text instead of raw URLs.",
        lineNum
      );
    }
  }

  if (!hasPrerequisites) {
    add(
      "VULTR-STRUCTURE-PREREQ",
      "ERROR",
      "Missing required `## Prerequisites` section."
    );
  }
  if (!hasConclusion) {
    add(
      "VULTR-STRUCTURE-CONCLUSION",
      "ERROR",
      "Missing required `## Conclusion` section."
    );
  }

  if (docType === "article" && prereqHasVultrMention) {
    add(
      "VULTR-ARTICLE-NEUTRALITY",
      "ERROR",
      "Articles must be cloud-agnostic; remove Vultr-specific wording from `## Prerequisites` (use e.g. 'An Ubuntu 24.04 machine')."
    );
  }

  if (docType === "guide" && hasPrerequisites && !prereqHasVultrLink) {
    add(
      "VULTR-GUIDE-LINKS",
      "WARNING",
      "Vultr Guides should link directly to relevant Vultr product pages in `## Prerequisites`."
    );
  }

  const errorCount = issues.filter((i) => i.severity === "ERROR").length;
  const warningCount = issues.filter((i) => i.severity === "WARNING").length;

  return {
    type: docType,
    wordCount: words,
    wordCountMultiplier,
    passed: errorCount === 0,
    errorCount,
    warningCount,
    issues,
  };
}

const isCliEntry =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCliEntry) {
  const args = process.argv.slice(2);
  const fileArg = args.find((a) => !a.startsWith("--"));
  const typeIdx = args.indexOf("--type");
  const type = typeIdx >= 0 ? args[typeIdx + 1] : "article";

  if (!fileArg) {
    console.error(
      "Usage: node .agents/skills/vultr-creator-docs/scripts/lint_vultr_doc.mjs <file.md> [--type article|guide]"
    );
    process.exit(2);
  }

  fs.readFile(path.resolve(fileArg), "utf8")
    .then((raw) => {
      const report = lintVultrDocument(raw, { type });
      console.log(JSON.stringify(report, null, 2));
      if (!report.passed) process.exitCode = 1;
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 2;
    });
}
