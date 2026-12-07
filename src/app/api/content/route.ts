import { NextRequest, NextResponse } from "next/server";
import {
  buildContentPath,
  type ContentFrontmatter,
  isContentFormat,
  isContentStatus,
} from "@/lib/content-model";
import {
  deleteContentFile,
  type GitHubRepoConfig,
  listAllContent,
  saveContentFile,
} from "@/lib/github";
import {
  deleteLocalContentFile,
  listLocalContent,
  saveLocalContentFile,
} from "@/lib/local-fs";
import { STUDIO_AUTH_COOKIE, verifySessionCookie } from "@/lib/studio-auth";

function readGitHubHeaders(req: NextRequest): GitHubRepoConfig | null {
  const token = req.headers.get("x-gitpress-github-token")?.trim();
  const repo = req.headers.get("x-gitpress-github-repo")?.trim();
  const branch = req.headers.get("x-gitpress-github-branch")?.trim() || "main";
  if (token && repo) {
    return { token, repo, branch };
  }
  return null;
}

function checkStudioAuth(req: NextRequest): NextResponse | null {
  const cookieVal = req.cookies.get(STUDIO_AUTH_COOKIE)?.value;
  if (!verifySessionCookie(cookieVal)) {
    return NextResponse.json(
      { error: "Studio session locked. Please unlock with passphrase." },
      { status: 401 }
    );
  }
  return null;
}

export async function GET(req: NextRequest) {
  const authError = checkStudioAuth(req);
  if (authError) return authError;

  try {
    const gh = readGitHubHeaders(req);
    if (gh) {
      const items = await listAllContent(gh);
      return NextResponse.json({ mode: "github", repo: gh.repo, branch: gh.branch, items });
    }

    const items = await listLocalContent();
    return NextResponse.json({ mode: "local", items });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load content";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

interface SaveBody {
  path?: string;
  sha?: string;
  commitMessage?: string;
  frontmatter?: Partial<ContentFrontmatter>;
  body?: string;
}

export async function POST(req: NextRequest) {
  const authError = checkStudioAuth(req);
  if (authError) return authError;

  try {
    const payload = (await req.json()) as SaveBody;
    const fm = payload.frontmatter;
    if (!fm || !fm.title?.trim()) {
      return NextResponse.json(
        { error: "frontmatter.title is required" },
        { status: 400 }
      );
    }

    const format = isContentFormat(fm.format) ? fm.format : "blog";
    const status = isContentStatus(fm.status) ? fm.status : "draft";

    const frontmatter: ContentFrontmatter = {
      title: fm.title.trim(),
      slug: fm.slug?.trim() || fm.title.trim(),
      format,
      ...(fm.publication ? { publication: fm.publication } : {}),
      ...(fm.experiment_slug ? { experiment_slug: fm.experiment_slug } : {}),
      ...(fm.exclusivity ? { exclusivity: fm.exclusivity } : {}),
      status,
      publish_date: fm.publish_date ?? "",
      source_project: fm.source_project ?? "",
      tags: Array.isArray(fm.tags) ? fm.tags : [],
      ...(fm.summary ? { summary: fm.summary } : {}),
      ...(fm.published_at ? { published_at: fm.published_at } : {}),
      ...(fm.external_url ? { external_url: fm.external_url } : {}),
    };

    const filePath =
      payload.path?.trim() || buildContentPath(format, frontmatter.slug);
    const body = payload.body ?? "";

    const gh = readGitHubHeaders(req);
    if (gh) {
      const item = await saveContentFile(gh, filePath, frontmatter, body, {
        sha: payload.sha,
        commitMessage: payload.commitMessage,
      });
      return NextResponse.json({ mode: "github", item });
    }

    const item = await saveLocalContentFile(filePath, frontmatter, body);
    return NextResponse.json({ mode: "local", item });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to save content";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const authError = checkStudioAuth(req);
  if (authError) return authError;

  try {
    const { path: filePath, sha } = (await req.json()) as {
      path?: string;
      sha?: string;
    };
    if (!filePath) {
      return NextResponse.json({ error: "path is required" }, { status: 400 });
    }

    const gh = readGitHubHeaders(req);
    if (gh) {
      await deleteContentFile(gh, filePath, sha);
      return NextResponse.json({ ok: true, mode: "github" });
    }

    await deleteLocalContentFile(filePath);
    return NextResponse.json({ ok: true, mode: "local" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete content";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
