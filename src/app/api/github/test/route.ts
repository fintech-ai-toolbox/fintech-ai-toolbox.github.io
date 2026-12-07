import { NextRequest, NextResponse } from "next/server";
import { testGitHubConnection } from "@/lib/github";

export async function POST(req: NextRequest) {
  try {
    const { repo, branch, token } = (await req.json()) as {
      repo?: string;
      branch?: string;
      token?: string;
    };

    if (!repo || !token) {
      return NextResponse.json(
        { ok: false, error: "Repository and Personal Access Token are required." },
        { status: 400 }
      );
    }

    const result = await testGitHubConnection({
      repo,
      branch: branch || "main",
      token,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Connection test failed" },
      { status: 500 }
    );
  }
}
