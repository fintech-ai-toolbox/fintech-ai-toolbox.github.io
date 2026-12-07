import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubSource } from "@/lib/github";

export async function POST(req: NextRequest) {
  try {
    const { url, token } = (await req.json()) as {
      url?: string;
      token?: string;
    };

    if (!url || !url.trim()) {
      return NextResponse.json(
        { error: "GitHub repository or commit URL is required." },
        { status: 400 }
      );
    }

    const result = await fetchGitHubSource(url, token);
    return NextResponse.json(result);
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to fetch GitHub repository or commit",
      },
      { status: 400 }
    );
  }
}
