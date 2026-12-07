import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import matter from "gray-matter";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildLinkedInPayload } from "../scripts/publishers/linkedin.mjs";
import {
  buildOAuth1Header,
  publishToTwitter,
  splitThreadSegments,
} from "../scripts/publishers/twitter.mjs";
import {
  isDueForPublication,
  runPublishDue,
} from "../scripts/publishers/publish-due.mjs";

const tempDirs: string[] = [];

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

describe("scheduled publishers", () => {
  it("detects due approved posts accurately", () => {
    const now = new Date("2026-12-15T12:00:00Z");
    expect(
      isDueForPublication(
        { status: "approved", publish_date: "2026-12-15T11:00:00Z" },
        now
      )
    ).toBe(true);
    expect(
      isDueForPublication(
        { status: "approved", publish_date: "2026-12-16T11:00:00Z" },
        now
      )
    ).toBe(false);
    expect(
      isDueForPublication(
        { status: "draft", publish_date: "2026-12-10T11:00:00Z" },
        now
      )
    ).toBe(false);
  });

  it("builds valid LinkedIn UGC payload and OAuth 1.0a headers", () => {
    const payload = buildLinkedInPayload("urn:li:person:abc", "Hello LinkedIn!");
    expect(payload.author).toBe("urn:li:person:abc");
    expect(payload.lifecycleState).toBe("PUBLISHED");

    const authHeader = buildOAuth1Header({
      method: "POST",
      url: "https://api.x.com/2/tweets",
      consumerKey: "ck",
      consumerSecret: "cs",
      accessToken: "at",
      accessSecret: "as",
      nonce: "fixednonce",
      timestamp: "1700000000",
    });
    expect(authHeader).toMatch(/^OAuth /);
    expect(authHeader).toContain('oauth_signature_method="HMAC-SHA1"');
    expect(authHeader).toContain("oauth_signature=");
  });

  it("chains X thread replies using --- delimiters", async () => {
    process.env.X_API_KEY = "k";
    process.env.X_API_SECRET = "s";
    process.env.X_ACCESS_TOKEN = "t";
    process.env.X_ACCESS_SECRET = "ts";

    const calls: Array<{ body: Record<string, unknown> }> = [];
    let counter = 100;
    const mockFetch = vi.fn().mockImplementation((_url: string, init: RequestInit) => {
      counter += 1;
      calls.push({ body: JSON.parse(String(init.body)) });
      return Promise.resolve({
        ok: true,
        json: async () => ({ data: { id: String(counter) } }),
      });
    });

    const thread = "1/ First tweet\n---\n2/ Second tweet\n---\n3/ Final tweet";
    expect(splitThreadSegments(thread)).toHaveLength(3);

    const res = await publishToTwitter({
      body: thread,
      dryRun: false,
      fetchImpl: mockFetch,
    });

    expect(res.ok).toBe(true);
    expect(res.tweetCount).toBe(3);
    expect(res.externalUrl).toBe("https://x.com/i/web/status/101");
    expect(calls[0].body.reply).toBeUndefined();
    expect(calls[1].body.reply).toEqual({ in_reply_to_tweet_id: "101" });
    expect(calls[2].body.reply).toEqual({ in_reply_to_tweet_id: "102" });
  });

  it("publishes due files and updates YAML frontmatter status to published", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "gitpress-pub-"));
    tempDirs.push(dir);
    await fs.mkdir(path.join(dir, "linkedin"), { recursive: true });
    await fs.mkdir(path.join(dir, "blog"), { recursive: true });

    const dueFile = path.join(dir, "linkedin", "due-post.md");
    await fs.writeFile(
      dueFile,
      `---
title: "Due Post"
slug: "due-post"
format: "linkedin"
status: "approved"
publish_date: "2026-12-01T10:00:00Z"
tags:
  - launch
---

Shipped GitPress Studio!
`,
      "utf8"
    );

    const futureFile = path.join(dir, "blog", "future-post.md");
    await fs.writeFile(
      futureFile,
      `---
title: "Future Post"
slug: "future-post"
format: "blog"
status: "approved"
publish_date: "2027-01-01T10:00:00Z"
tags: []
---

Coming soon.
`,
      "utf8"
    );

    const summary = await runPublishDue({
      contentRoot: dir,
      now: new Date("2026-12-07T16:00:00Z"),
      dryRun: false,
      publishers: {
        linkedin: async () => ({
          ok: true,
          channel: "linkedin",
          externalUrl: "https://www.linkedin.com/feed/update/urn:li:share:999",
        }),
        "x-twitter": async () => ({
          ok: true,
          channel: "x-twitter",
          tweetCount: 1,
          externalUrl: "",
        }),
        bluesky: async () => ({
          ok: true,
          channel: "bluesky",
          postCount: 1,
          externalUrl: "",
        }),
        newsletter: async () => ({ ok: true, channel: "buttondown", externalUrl: "" }),
      },
    });

    expect(summary.scanned).toBe(2);
    expect(summary.due).toBe(1);
    expect(summary.published).toHaveLength(1);
    expect(summary.errors).toHaveLength(0);

    const updated = matter(await fs.readFile(dueFile, "utf8"));
    expect(updated.data.status).toBe("published");
    expect(updated.data.external_url).toBe(
      "https://www.linkedin.com/feed/update/urn:li:share:999"
    );
    expect(updated.data.published_at).toBe("2026-12-07T16:00:00.000Z");

    const untouched = matter(await fs.readFile(futureFile, "utf8"));
    expect(untouched.data.status).toBe("approved");
  });
});
