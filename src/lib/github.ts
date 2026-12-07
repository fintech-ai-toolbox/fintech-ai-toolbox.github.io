import { Octokit } from "@octokit/rest";
import sodium from "libsodium-wrappers";
import gitpressConfig from "@config";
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

export interface GitHubRepoConfig {
  repo: string; // "owner/name"
  branch: string;
  token: string;
}

export interface ParsedRepoSlug {
  owner: string;
  repo: string;
}

export function parseRepoSlug(slug: string): ParsedRepoSlug {
  const cleaned = slug
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/^\/+|\/+$/g, "");
  const [owner, repo] = cleaned.split("/");
  if (!owner || !repo) {
    throw new Error(`Invalid repository format "${slug}". Expected "owner/repo".`);
  }
  return { owner, repo };
}

export function createOctokit(token: string): Octokit {
  return new Octokit({ auth: token });
}

export async function encryptSecretForGitHub(
  publicKeyBase64: string,
  secretValue: string
): Promise<string> {
  await sodium.ready;
  const binKey = sodium.from_base64(
    publicKeyBase64,
    sodium.base64_variants.ORIGINAL
  );
  const binSec = sodium.from_string(secretValue);
  const encBytes = sodium.crypto_box_seal(binSec, binKey);
  return sodium.to_base64(encBytes, sodium.base64_variants.ORIGINAL);
}

export async function listAllContent(
  config: GitHubRepoConfig,
  octokitClient?: Octokit
): Promise<ContentItem[]> {
  const { owner, repo } = parseRepoSlug(config.repo);
  const octokit = octokitClient ?? createOctokit(config.token);
  const items: ContentItem[] = [];

  const folderResults = await Promise.all(
    CONTENT_FORMATS.map(async (format): Promise<ContentItem[]> => {
      const folder = gitpressConfig.formats[format].folder;
      const dirPath = `${gitpressConfig.contentRoot}/${folder}`;

      try {
        const response = await octokit.repos.getContent({
          owner,
          repo,
          path: dirPath,
          ref: config.branch,
        });

        if (!Array.isArray(response.data)) return [];

        const mdFiles = response.data.filter(
          (entry) => entry.type === "file" && entry.name.endsWith(".md")
        );

        const loaded = await Promise.all(
          mdFiles.map(async (fileEntry) => {
            const fileRes = await octokit.repos.getContent({
              owner,
              repo,
              path: fileEntry.path,
              ref: config.branch,
            });

            if (Array.isArray(fileRes.data) || fileRes.data.type !== "file") {
              return null;
            }
            const contentBase64 = fileRes.data.content ?? "";
            const raw = Buffer.from(contentBase64, "base64").toString("utf8");
            return parseContentMarkdown(fileEntry.path, raw, fileRes.data.sha);
          })
        );

        return loaded.filter((item): item is ContentItem => item !== null);
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status === 404) {
          return [];
        }
        throw err;
      }
    })
  );

  for (const batch of folderResults) {
    items.push(...batch);
  }

  return sortContentItems(items);
}

export async function saveContentFile(
  config: GitHubRepoConfig,
  filePath: string,
  frontmatter: ContentFrontmatter,
  body: string,
  options?: {
    sha?: string;
    commitMessage?: string;
    octokitClient?: Octokit;
  }
): Promise<ContentItem> {
  const safePath = validateContentPath(filePath);
  const { owner, repo } = parseRepoSlug(config.repo);
  const octokit = options?.octokitClient ?? createOctokit(config.token);

  let sha = options?.sha;
  if (!sha) {
    try {
      const existing = await octokit.repos.getContent({
        owner,
        repo,
        path: safePath,
        ref: config.branch,
      });
      if (!Array.isArray(existing.data) && existing.data.type === "file") {
        sha = existing.data.sha;
      }
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status !== 404) throw err;
    }
  }

  const serialized = serializeContentMarkdown(frontmatter, body);
  const encoded = Buffer.from(serialized, "utf8").toString("base64");
  const commitMessage =
    options?.commitMessage ??
    `content(${frontmatter.format}): ${frontmatter.status} "${frontmatter.title}"`;

  const res = await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path: safePath,
    branch: config.branch,
    message: commitMessage,
    content: encoded,
    ...(sha ? { sha } : {}),
  });

  const newSha = res.data.content?.sha;
  return parseContentMarkdown(safePath, serialized, newSha);
}

export async function deleteContentFile(
  config: GitHubRepoConfig,
  filePath: string,
  sha?: string,
  octokitClient?: Octokit
): Promise<void> {
  const safePath = validateContentPath(filePath);
  const { owner, repo } = parseRepoSlug(config.repo);
  const octokit = octokitClient ?? createOctokit(config.token);

  let targetSha = sha;
  if (!targetSha) {
    const existing = await octokit.repos.getContent({
      owner,
      repo,
      path: safePath,
      ref: config.branch,
    });
    if (!Array.isArray(existing.data) && existing.data.type === "file") {
      targetSha = existing.data.sha;
    }
  }

  if (!targetSha) {
    throw new Error(`Could not resolve file SHA to delete ${safePath}`);
  }

  await octokit.repos.deleteFile({
    owner,
    repo,
    path: safePath,
    branch: config.branch,
    message: `content: delete ${safePath}`,
    sha: targetSha,
  });
}

export async function syncGitHubSecret(
  config: GitHubRepoConfig,
  secretName: string,
  secretValue: string,
  octokitClient?: Octokit
): Promise<{ secretName: string; keyId: string }> {
  const normalizedName = secretName.trim().toUpperCase();
  if (!/^[A-Z_][A-Z0-9_]*$/.test(normalizedName)) {
    throw new Error(`Invalid GitHub Actions secret name: ${secretName}`);
  }
  if (!secretValue.trim()) {
    throw new Error(`Secret value for ${normalizedName} cannot be empty`);
  }

  const { owner, repo } = parseRepoSlug(config.repo);
  const octokit = octokitClient ?? createOctokit(config.token);

  const keyRes = await octokit.actions.getRepoPublicKey({ owner, repo });
  const encryptedValue = await encryptSecretForGitHub(
    keyRes.data.key,
    secretValue.trim()
  );

  await octokit.actions.createOrUpdateRepoSecret({
    owner,
    repo,
    secret_name: normalizedName,
    encrypted_value: encryptedValue,
    key_id: keyRes.data.key_id,
  });

  return {
    secretName: normalizedName,
    keyId: keyRes.data.key_id,
  };
}

export async function testGitHubConnection(
  config: GitHubRepoConfig,
  octokitClient?: Octokit
): Promise<{
  ok: boolean;
  fullName?: string;
  defaultBranch?: string;
  private?: boolean;
  permissions?: Record<string, boolean>;
  error?: string;
}> {
  try {
    const { owner, repo } = parseRepoSlug(config.repo);
    const octokit = octokitClient ?? createOctokit(config.token);
    const res = await octokit.repos.get({ owner, repo });
    return {
      ok: true,
      fullName: res.data.full_name,
      defaultBranch: res.data.default_branch,
      private: res.data.private,
      permissions: res.data.permissions as Record<string, boolean> | undefined,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "GitHub connection failed",
    };
  }
}

export async function listAllExperiments(
  config: GitHubRepoConfig,
  octokitClient?: Octokit
): Promise<ExperimentItem[]> {
  const { owner, repo } = parseRepoSlug(config.repo);
  const octokit = octokitClient ?? createOctokit(config.token);
  const dirPath = `${gitpressConfig.contentRoot}/${gitpressConfig.experimentsFolder}`;

  try {
    const response = await octokit.repos.getContent({
      owner,
      repo,
      path: dirPath,
      ref: config.branch,
    });
    if (!Array.isArray(response.data)) return [];
    const mdFiles = response.data.filter(
      (entry) => entry.type === "file" && entry.name.endsWith(".md")
    );
    const loaded = await Promise.all(
      mdFiles.map(async (fileEntry) => {
        const fileRes = await octokit.repos.getContent({
          owner,
          repo,
          path: fileEntry.path,
          ref: config.branch,
        });
        if (Array.isArray(fileRes.data) || fileRes.data.type !== "file") {
          return null;
        }
        const raw = Buffer.from(fileRes.data.content ?? "", "base64").toString(
          "utf8"
        );
        return parseExperimentMarkdown(fileEntry.path, raw, fileRes.data.sha);
      })
    );
    return loaded
      .filter((item): item is ExperimentItem => item !== null)
      .sort((a, b) => a.frontmatter.title.localeCompare(b.frontmatter.title));
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status;
    if (status === 404) return [];
    throw err;
  }
}

export async function saveExperimentFile(
  config: GitHubRepoConfig,
  filePath: string,
  frontmatter: ExperimentFrontmatter,
  body: string,
  options?: { sha?: string; commitMessage?: string; octokitClient?: Octokit }
): Promise<ExperimentItem> {
  const safePath = validateExperimentPath(filePath);
  const { owner, repo } = parseRepoSlug(config.repo);
  const octokit = options?.octokitClient ?? createOctokit(config.token);

  let sha = options?.sha;
  if (!sha) {
    try {
      const existing = await octokit.repos.getContent({
        owner,
        repo,
        path: safePath,
        ref: config.branch,
      });
      if (!Array.isArray(existing.data) && existing.data.type === "file") {
        sha = existing.data.sha;
      }
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status !== 404) throw err;
    }
  }

  const serialized = serializeExperimentMarkdown(frontmatter, body);
  const encoded = Buffer.from(serialized, "utf8").toString("base64");
  const commitMessage =
    options?.commitMessage ??
    `experiment(${frontmatter.stage}): update "${frontmatter.title}"`;

  const res = await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path: safePath,
    branch: config.branch,
    message: commitMessage,
    content: encoded,
    ...(sha ? { sha } : {}),
  });

  return parseExperimentMarkdown(safePath, serialized, res.data.content?.sha);
}

export async function deleteExperimentFile(
  config: GitHubRepoConfig,
  filePath: string,
  sha?: string,
  octokitClient?: Octokit
): Promise<void> {
  const safePath = validateExperimentPath(filePath);
  const { owner, repo } = parseRepoSlug(config.repo);
  const octokit = octokitClient ?? createOctokit(config.token);

  let targetSha = sha;
  if (!targetSha) {
    const existing = await octokit.repos.getContent({
      owner,
      repo,
      path: safePath,
      ref: config.branch,
    });
    if (!Array.isArray(existing.data) && existing.data.type === "file") {
      targetSha = existing.data.sha;
    }
  }
  if (!targetSha) {
    throw new Error(`Could not resolve SHA to delete ${safePath}`);
  }

  await octokit.repos.deleteFile({
    owner,
    repo,
    path: safePath,
    branch: config.branch,
    message: `experiment: delete ${safePath}`,
    sha: targetSha,
  });
}

export async function fetchGitHubSource(
  sourceUrl: string,
  token?: string
): Promise<{ projectName: string; summaryText: string }> {
  const trimmed = sourceUrl.trim();
  const commitMatch = trimmed.match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/commit\/([0-9a-f]{7,40})/i
  );
  const repoMatch = trimmed.match(/^https?:\/\/github\.com\/([^/]+)\/([^/#?]+)/i);

  const octokit = new Octokit(token ? { auth: token } : {});

  if (commitMatch) {
    const [, owner, repo, ref] = commitMatch;
    const commitRes = await octokit.repos.getCommit({ owner, repo, ref });
    const filesSummary = (commitRes.data.files ?? [])
      .slice(0, 10)
      .map(
        (file) =>
          `- ${file.filename} (+${file.additions}/-${file.deletions}):\n${(file.patch ?? "").slice(0, 500)}`
      )
      .join("\n");
    return {
      projectName: `${owner}/${repo}`,
      summaryText: [
        `Repository: ${owner}/${repo}`,
        `Commit: ${commitRes.data.sha.slice(0, 7)}`,
        `Message: ${commitRes.data.commit.message}`,
        `Changed Files:\n${filesSummary}`,
      ].join("\n\n"),
    };
  }

  if (repoMatch) {
    const [, owner, rawRepo] = repoMatch;
    const repo = rawRepo.replace(/\.git$/i, "");
    const [repoRes, readmeRes] = await Promise.all([
      octokit.repos.get({ owner, repo }),
      octokit.repos
        .getReadme({ owner, repo })
        .catch(() => null),
    ]);

    const readmeText =
      readmeRes && "content" in readmeRes.data && readmeRes.data.content
        ? Buffer.from(readmeRes.data.content, "base64")
            .toString("utf8")
            .slice(0, 4500)
        : "";

    return {
      projectName: repoRes.data.name,
      summaryText: [
        `Repository: ${repoRes.data.full_name}`,
        `Description: ${repoRes.data.description ?? "No description"}`,
        `Primary Language: ${repoRes.data.language ?? "Unknown"}`,
        `Topics: ${(repoRes.data.topics ?? []).join(", ")}`,
        readmeText ? `README Excerpt:\n${readmeText}` : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
    };
  }

  throw new Error(
    "URL must be a valid GitHub repository or commit URL (e.g. https://github.com/owner/repo)."
  );
}
