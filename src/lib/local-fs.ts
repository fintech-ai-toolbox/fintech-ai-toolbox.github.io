import fs from "node:fs/promises";
import path from "node:path";
import gitpressConfig, { type ContentFormat } from "@config";
import {
  CONTENT_FORMATS,
  type ContentFrontmatter,
  type ContentItem,
  parseContentMarkdown,
  serializeContentMarkdown,
  sortContentItems,
  validateContentPath,
} from "./content-model";
import {
  type ExperimentFrontmatter,
  type ExperimentItem,
  parseExperimentMarkdown,
  serializeExperimentMarkdown,
  validateExperimentPath,
} from "./experiments-model";

function resolveRepoRoot(rootDir?: string): string {
  return rootDir ? path.resolve(rootDir) : process.cwd();
}

export async function listLocalContent(rootDir?: string): Promise<ContentItem[]> {
  const base = resolveRepoRoot(rootDir);

  const batches = await Promise.all(
    CONTENT_FORMATS.map(async (format): Promise<ContentItem[]> => {
      const folder = gitpressConfig.formats[format].folder;
      const dirPath = path.join(base, gitpressConfig.contentRoot, folder);

      let entries: string[];
      try {
        entries = await fs.readdir(dirPath);
      } catch {
        return [];
      }

      const mdEntries = entries.filter((entry) => entry.endsWith(".md"));
      return Promise.all(
        mdEntries.map(async (entry) => {
          const relPath = `${gitpressConfig.contentRoot}/${folder}/${entry}`;
          const fullPath = path.join(dirPath, entry);
          const raw = await fs.readFile(fullPath, "utf8");
          return parseContentMarkdown(relPath, raw);
        })
      );
    })
  );

  return sortContentItems(batches.flat());
}

export async function getLocalBlogPostBySlug(
  slug: string,
  rootDir?: string
): Promise<ContentItem | null> {
  const all = await listLocalContent(rootDir);
  return (
    all.find(
      (item) =>
        item.frontmatter.format === "blog" && item.frontmatter.slug === slug
    ) ?? null
  );
}

export async function listPublicBlogPosts(rootDir?: string): Promise<ContentItem[]> {
  const all = await listLocalContent(rootDir);
  return all.filter(
    (item) =>
      item.frontmatter.format === "blog" &&
      (item.frontmatter.status === "published" ||
        item.frontmatter.status === "approved")
  );
}

export async function saveLocalContentFile(
  filePath: string,
  frontmatter: ContentFrontmatter,
  body: string,
  rootDir?: string
): Promise<ContentItem> {
  const safeRelPath = validateContentPath(filePath);
  const base = resolveRepoRoot(rootDir);
  const fullPath = path.join(base, safeRelPath);

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  const serialized = serializeContentMarkdown(frontmatter, body);
  await fs.writeFile(fullPath, serialized, "utf8");

  return parseContentMarkdown(safeRelPath, serialized);
}

export async function deleteLocalContentFile(
  filePath: string,
  rootDir?: string
): Promise<void> {
  const safeRelPath = validateContentPath(filePath);
  const base = resolveRepoRoot(rootDir);
  const fullPath = path.join(base, safeRelPath);
  await fs.unlink(fullPath);
}

export async function ensureContentDirectories(rootDir?: string): Promise<void> {
  const base = resolveRepoRoot(rootDir);
  await Promise.all([
    ...(CONTENT_FORMATS as ContentFormat[]).map((format) => {
      const folder = gitpressConfig.formats[format].folder;
      return fs.mkdir(path.join(base, gitpressConfig.contentRoot, folder), {
        recursive: true,
      });
    }),
    fs.mkdir(
      path.join(base, gitpressConfig.contentRoot, gitpressConfig.experimentsFolder),
      { recursive: true }
    ),
  ]);
}

export async function listLocalExperiments(
  rootDir?: string
): Promise<ExperimentItem[]> {
  const base = resolveRepoRoot(rootDir);
  const dirPath = path.join(
    base,
    gitpressConfig.contentRoot,
    gitpressConfig.experimentsFolder
  );

  let entries: string[];
  try {
    entries = await fs.readdir(dirPath);
  } catch {
    return [];
  }

  const mdEntries = entries.filter((entry) => entry.endsWith(".md"));
  const loaded = await Promise.all(
    mdEntries.map(async (entry) => {
      const relPath = `${gitpressConfig.contentRoot}/${gitpressConfig.experimentsFolder}/${entry}`;
      const raw = await fs.readFile(path.join(dirPath, entry), "utf8");
      return parseExperimentMarkdown(relPath, raw);
    })
  );

  return loaded.sort((a, b) =>
    a.frontmatter.title.localeCompare(b.frontmatter.title)
  );
}

export async function saveLocalExperimentFile(
  filePath: string,
  frontmatter: ExperimentFrontmatter,
  body: string,
  rootDir?: string
): Promise<ExperimentItem> {
  const safeRelPath = validateExperimentPath(filePath);
  const base = resolveRepoRoot(rootDir);
  const fullPath = path.join(base, safeRelPath);

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  const serialized = serializeExperimentMarkdown(frontmatter, body);
  await fs.writeFile(fullPath, serialized, "utf8");
  return parseExperimentMarkdown(safeRelPath, serialized);
}

export async function deleteLocalExperimentFile(
  filePath: string,
  rootDir?: string
): Promise<void> {
  const safeRelPath = validateExperimentPath(filePath);
  const base = resolveRepoRoot(rootDir);
  await fs.unlink(path.join(base, safeRelPath));
}
