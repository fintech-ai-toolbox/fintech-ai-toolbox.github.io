import matter from "gray-matter";
import gitpressConfig, {
  type ContentFormat,
  type PublicationId,
} from "@config";
import type { ExclusivityRule } from "./experiments-model";

export type ContentStatus = "draft" | "review" | "approved" | "published";

export const CONTENT_FORMATS: ContentFormat[] = [
  "blog",
  "linkedin",
  "x-twitter",
  "newsletter",
];

export const CONTENT_STATUSES: ContentStatus[] = [
  "draft",
  "review",
  "approved",
  "published",
];

export interface ContentFrontmatter {
  title: string;
  slug: string;
  format: ContentFormat;
  publication?: PublicationId;
  experiment_slug?: string;
  exclusivity?: ExclusivityRule;
  status: ContentStatus;
  publish_date: string;
  source_project: string;
  tags: string[];
  summary?: string;
  published_at?: string;
  external_url?: string;
}

export interface ContentItem {
  id: string;
  path: string;
  sha?: string;
  frontmatter: ContentFrontmatter;
  body: string;
  raw: string;
}

export interface PlatformMetrics {
  charCount: number;
  wordCount: number;
  readingTimeMin: number;
  limit?: number;
  isOverLimit: boolean;
  threadParts?: Array<{
    index: number;
    text: string;
    chars: number;
    overLimit: boolean;
  }>;
}

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "untitled-post";
}

export function isContentFormat(value: unknown): value is ContentFormat {
  return typeof value === "string" && CONTENT_FORMATS.includes(value as ContentFormat);
}

export function isContentStatus(value: unknown): value is ContentStatus {
  return typeof value === "string" && CONTENT_STATUSES.includes(value as ContentStatus);
}

export function inferFormatFromPath(filePath: string): ContentFormat {
  const normalized = filePath.replace(/\\/g, "/");
  for (const format of CONTENT_FORMATS) {
    const folder = gitpressConfig.formats[format].folder;
    if (normalized.includes(`/${folder}/`) || normalized.startsWith(`${folder}/`)) {
      return format;
    }
  }
  return "blog";
}

export function buildContentPath(format: ContentFormat, slug: string): string {
  const safeSlug = slugify(slug);
  const folder = gitpressConfig.formats[format].folder;
  return `${gitpressConfig.contentRoot}/${folder}/${safeSlug}.md`;
}

export function validateContentPath(filePath: string): string {
  const normalized = filePath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (normalized.includes("..") || !normalized.startsWith(`${gitpressConfig.contentRoot}/`)) {
    throw new Error(`Invalid content path outside ${gitpressConfig.contentRoot}/: ${filePath}`);
  }
  if (!normalized.endsWith(".md")) {
    throw new Error(`Content file must end with .md: ${filePath}`);
  }
  return normalized;
}

function normalizeDateField(value: unknown): string {
  if (!value) return "";
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  }
  if (typeof value === "string") {
    return value.trim();
  }
  return "";
}

function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  return [];
}

export function parseContentMarkdown(
  filePath: string,
  rawMarkdown: string,
  sha?: string
): ContentItem {
  const parsed = matter(rawMarkdown);
  const data = parsed.data as Record<string, unknown>;
  const inferredFormat = inferFormatFromPath(filePath);
  const fileBaseName = filePath.split("/").pop()?.replace(/\.md$/i, "") ?? "untitled";

  const format: ContentFormat = isContentFormat(data.format)
    ? data.format
    : inferredFormat;

  const status: ContentStatus = isContentStatus(data.status)
    ? data.status
    : "draft";

  const slug =
    typeof data.slug === "string" && data.slug.trim().length > 0
      ? slugify(data.slug)
      : slugify(fileBaseName);

  const title =
    typeof data.title === "string" && data.title.trim().length > 0
      ? data.title.trim()
      : fileBaseName
          .split("-")
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(" ");

  const validPublications = Object.keys(gitpressConfig.publications);
  const publication =
    typeof data.publication === "string" && validPublications.includes(data.publication)
      ? (data.publication as PublicationId)
      : undefined;

  const validExclusivities: ExclusivityRule[] = [
    "non-exclusive",
    "canonical-allowed",
    "exclusive-article",
  ];
  const exclusivity =
    typeof data.exclusivity === "string" &&
    validExclusivities.includes(data.exclusivity as ExclusivityRule)
      ? (data.exclusivity as ExclusivityRule)
      : undefined;

  const frontmatter: ContentFrontmatter = {
    title,
    slug,
    format,
    ...(publication ? { publication } : {}),
    ...(typeof data.experiment_slug === "string" && data.experiment_slug.trim()
      ? { experiment_slug: slugify(data.experiment_slug) }
      : {}),
    ...(exclusivity ? { exclusivity } : {}),
    status,
    publish_date: normalizeDateField(data.publish_date),
    source_project:
      typeof data.source_project === "string" ? data.source_project.trim() : "",
    tags: normalizeTags(data.tags),
    ...(typeof data.summary === "string" && data.summary.trim()
      ? { summary: data.summary.trim() }
      : {}),
    ...(normalizeDateField(data.published_at)
      ? { published_at: normalizeDateField(data.published_at) }
      : {}),
    ...(typeof data.external_url === "string" && data.external_url.trim()
      ? { external_url: data.external_url.trim() }
      : {}),
  };

  return {
    id: filePath,
    path: filePath,
    sha,
    frontmatter,
    body: parsed.content.trim(),
    raw: rawMarkdown,
  };
}

export function serializeContentMarkdown(
  frontmatter: ContentFrontmatter,
  body: string
): string {
  const cleanFrontmatter: Record<string, unknown> = {
    title: frontmatter.title.trim(),
    slug: slugify(frontmatter.slug || frontmatter.title),
    format: frontmatter.format,
    ...(frontmatter.publication ? { publication: frontmatter.publication } : {}),
    ...(frontmatter.experiment_slug?.trim()
      ? { experiment_slug: slugify(frontmatter.experiment_slug) }
      : {}),
    ...(frontmatter.exclusivity ? { exclusivity: frontmatter.exclusivity } : {}),
    status: frontmatter.status,
    publish_date: frontmatter.publish_date || "",
    source_project: frontmatter.source_project || "",
    tags: frontmatter.tags.map((t) => t.trim()).filter(Boolean),
  };

  if (frontmatter.summary && frontmatter.summary.trim()) {
    cleanFrontmatter.summary = frontmatter.summary.trim();
  }
  if (frontmatter.published_at && frontmatter.published_at.trim()) {
    cleanFrontmatter.published_at = frontmatter.published_at.trim();
  }
  if (frontmatter.external_url && frontmatter.external_url.trim()) {
    cleanFrontmatter.external_url = frontmatter.external_url.trim();
  }

  return matter.stringify(`${body.trim()}\n`, cleanFrontmatter);
}

export function splitXThread(body: string): string[] {
  return body
    .split(/\n\s*---\s*\n/g)
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0);
}

export function computePlatformMetrics(
  format: ContentFormat,
  body: string
): PlatformMetrics {
  const trimmed = body.trim();
  const charCount = trimmed.length;
  const wordCount = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 220));
  const formatCfg = gitpressConfig.formats[format];

  if (format === "x-twitter") {
    const limit = formatCfg.maxChars ?? 280;
    const segments = splitXThread(trimmed);
    const threadParts = (segments.length > 0 ? segments : [""]).map((text, idx) => ({
      index: idx + 1,
      text,
      chars: text.length,
      overLimit: text.length > limit,
    }));
    return {
      charCount,
      wordCount,
      readingTimeMin,
      limit,
      isOverLimit: threadParts.some((part) => part.overLimit),
      threadParts,
    };
  }

  const limit = formatCfg.maxChars;
  return {
    charCount,
    wordCount,
    readingTimeMin,
    limit,
    isOverLimit: typeof limit === "number" ? charCount > limit : false,
  };
}

export function sortContentItems(items: ContentItem[]): ContentItem[] {
  const statusWeight: Record<ContentStatus, number> = {
    review: 0,
    approved: 1,
    draft: 2,
    published: 3,
  };

  return [...items].sort((a, b) => {
    const dateA = a.frontmatter.publish_date
      ? Date.parse(a.frontmatter.publish_date)
      : Number.NaN;
    const dateB = b.frontmatter.publish_date
      ? Date.parse(b.frontmatter.publish_date)
      : Number.NaN;

    if (!Number.isNaN(dateA) && !Number.isNaN(dateB) && dateA !== dateB) {
      return dateB - dateA;
    }
    if (!Number.isNaN(dateA) && Number.isNaN(dateB)) return -1;
    if (Number.isNaN(dateA) && !Number.isNaN(dateB)) return 1;

    const sw = statusWeight[a.frontmatter.status] - statusWeight[b.frontmatter.status];
    if (sw !== 0) return sw;
    return a.frontmatter.title.localeCompare(b.frontmatter.title);
  });
}
