import { NextRequest, NextResponse } from "next/server";
import {
  buildExperimentPath,
  type ExperimentFrontmatter,
  isExperimentStage,
  isPublicationId,
} from "@/lib/experiments-model";
import {
  deleteExperimentFile,
  type GitHubRepoConfig,
  listAllExperiments,
  saveExperimentFile,
} from "@/lib/github";
import {
  deleteLocalExperimentFile,
  listLocalExperiments,
  saveLocalExperimentFile,
} from "@/lib/local-fs";
import { STUDIO_AUTH_COOKIE, verifySessionCookie } from "@/lib/studio-auth";

function readGitHubHeaders(req: NextRequest): GitHubRepoConfig | null {
  const token = req.headers.get("x-gitpress-github-token")?.trim();
  const repo = req.headers.get("x-gitpress-github-repo")?.trim();
  const branch = req.headers.get("x-gitpress-github-branch")?.trim() || "main";
  if (token && repo) return { token, repo, branch };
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
      const experiments = await listAllExperiments(gh);
      return NextResponse.json({ mode: "github", experiments });
    }
    const experiments = await listLocalExperiments();
    return NextResponse.json({ mode: "local", experiments });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load experiments" },
      { status: 500 }
    );
  }
}

interface SaveExperimentBody {
  path?: string;
  sha?: string;
  commitMessage?: string;
  frontmatter?: Partial<ExperimentFrontmatter>;
  body?: string;
}

export async function POST(req: NextRequest) {
  const authError = checkStudioAuth(req);
  if (authError) return authError;

  try {
    const payload = (await req.json()) as SaveExperimentBody;
    const fm = payload.frontmatter;
    if (!fm || !fm.title?.trim()) {
      return NextResponse.json(
        { error: "frontmatter.title is required" },
        { status: 400 }
      );
    }

    const frontmatter: ExperimentFrontmatter = {
      title: fm.title.trim(),
      slug: fm.slug?.trim() || fm.title.trim(),
      publication: isPublicationId(fm.publication)
        ? fm.publication
        : "financial-engineering",
      stage: isExperimentStage(fm.stage) ? fm.stage : "research",
      problem: fm.problem ?? "",
      learning_goals: Array.isArray(fm.learning_goals) ? fm.learning_goals : [],
      repo_url: fm.repo_url ?? "",
      evidence: fm.evidence ?? {
        reproducible_docker: false,
        automated_tests: false,
        benchmarks_recorded: false,
      },
      monetization: Array.isArray(fm.monetization) ? fm.monetization : [],
    };

    const filePath = payload.path?.trim() || buildExperimentPath(frontmatter.slug);
    const body = payload.body ?? "";

    const gh = readGitHubHeaders(req);
    if (gh) {
      const experiment = await saveExperimentFile(gh, filePath, frontmatter, body, {
        sha: payload.sha,
        commitMessage: payload.commitMessage,
      });
      return NextResponse.json({ mode: "github", experiment });
    }

    const experiment = await saveLocalExperimentFile(filePath, frontmatter, body);
    return NextResponse.json({ mode: "local", experiment });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save experiment" },
      { status: 500 }
    );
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
      await deleteExperimentFile(gh, filePath, sha);
      return NextResponse.json({ ok: true, mode: "github" });
    }

    await deleteLocalExperimentFile(filePath);
    return NextResponse.json({ ok: true, mode: "local" });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete experiment" },
      { status: 500 }
    );
  }
}
