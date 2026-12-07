#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { publishToLinkedIn } from "./linkedin.mjs";
import { publishToTwitter } from "./twitter.mjs";
import { publishToBluesky } from "./bluesky.mjs";
import { publishToButtondown } from "./buttondown.mjs";

const FORMAT_FOLDERS = ["blog", "linkedin", "x-twitter", "newsletter"];

export function isDueForPublication(frontmatter, now = new Date()) {
  if (!frontmatter || frontmatter.status !== "approved") return false;
  if (!frontmatter.publish_date) return false;
  const scheduled = new Date(frontmatter.publish_date);
  if (Number.isNaN(scheduled.getTime())) return false;
  return scheduled.getTime() <= now.getTime();
}

export async function runPublishDue({
  contentRoot = path.resolve(process.cwd(), "content"),
  now = new Date(),
  dryRun = false,
  publishers = {
    linkedin: publishToLinkedIn,
    "x-twitter": publishToTwitter,
    bluesky: publishToBluesky,
    newsletter: publishToButtondown,
  },
} = {}) {
  const summary = {
    scanned: 0,
    due: 0,
    published: [],
    skipped: [],
    errors: [],
  };

  for (const folder of FORMAT_FOLDERS) {
    const dir = path.join(contentRoot, folder);
    let entries;
    try {
      entries = await fs.readdir(dir);
    } catch {
      continue;
    }

    for (const file of entries) {
      if (!file.endsWith(".md")) continue;
      summary.scanned += 1;
      const fullPath = path.join(dir, file);
      const raw = await fs.readFile(fullPath, "utf8");
      const parsed = matter(raw);
      const fm = parsed.data;

      if (!isDueForPublication(fm, now)) {
        summary.skipped.push({ file: `${folder}/${file}`, reason: fm.status ?? "unscheduled" });
        continue;
      }

      summary.due += 1;
      const format = fm.format || folder;

      try {
        let result = { ok: true, channel: format, externalUrl: "" };

        if (format === "blog") {
          result = { ok: true, channel: "blog", externalUrl: `/blog/${fm.slug || file.replace(/\.md$/, "")}` };
        } else if (format === "linkedin") {
          result = await publishers.linkedin({
            title: fm.title,
            body: parsed.content,
            dryRun,
          });
        } else if (format === "x-twitter") {
          result = await publishers["x-twitter"]({
            title: fm.title,
            body: parsed.content,
            dryRun,
          });
          if (process.env.BLUESKY_HANDLE && process.env.BLUESKY_APP_PASSWORD && publishers.bluesky) {
            await publishers.bluesky({ title: fm.title, body: parsed.content, dryRun });
          }
        } else if (format === "newsletter") {
          result = await publishers.newsletter({
            title: fm.title,
            body: parsed.content,
            dryRun,
          });
        }

        if (!dryRun) {
          const updatedFm = {
            ...fm,
            status: "published",
            published_at: now.toISOString(),
            ...(result.externalUrl ? { external_url: result.externalUrl } : {}),
          };
          const updatedRaw = matter.stringify(`${parsed.content.trim()}\n`, updatedFm);
          await fs.writeFile(fullPath, updatedRaw, "utf8");
        }

        summary.published.push({
          file: `${folder}/${file}`,
          format,
          dryRun,
          externalUrl: result.externalUrl ?? "",
        });
      } catch (err) {
        summary.errors.push({
          file: `${folder}/${file}`,
          format,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }

  return summary;
}

const isCliEntry =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCliEntry) {
  const dryRun = process.argv.includes("--dry-run");
  runPublishDue({ dryRun })
    .then((summary) => {
      console.log(JSON.stringify(summary, null, 2));
      if (summary.errors.length > 0) {
        process.exitCode = 1;
      }
    })
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    });
}
