import { NextRequest, NextResponse } from "next/server";
import { syncGitHubSecret } from "@/lib/github";

export async function POST(req: NextRequest) {
  try {
    const { repo, branch, token, secrets } = (await req.json()) as {
      repo?: string;
      branch?: string;
      token?: string;
      secrets?: Record<string, string>;
    };

    if (!repo || !token) {
      return NextResponse.json(
        { error: "GitHub repository and token are required to sync secrets." },
        { status: 400 }
      );
    }

    const entries = Object.entries(secrets ?? {}).filter(
      ([, value]) => typeof value === "string" && value.trim().length > 0
    );

    if (entries.length === 0) {
      return NextResponse.json(
        { error: "No non-empty social tokens configured to sync." },
        { status: 400 }
      );
    }

    const results = await Promise.all(
      entries.map(([name, value]) =>
        syncGitHubSecret({ repo, branch: branch || "main", token }, name, value)
      )
    );
    const synced = results.map((res) => res.secretName);

    return NextResponse.json({
      ok: true,
      syncedCount: synced.length,
      synced,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to sync secrets to GitHub Actions",
      },
      { status: 500 }
    );
  }
}
