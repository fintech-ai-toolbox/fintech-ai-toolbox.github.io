import { NextRequest, NextResponse } from "next/server";
import type { AIProviderId } from "@config";
import { testAIProviderConnection } from "@/lib/ai-generator";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      provider?: AIProviderId;
      apiKey?: string;
      model?: string;
      ollamaBaseUrl?: string;
    };

    const result = await testAIProviderConnection({
      provider: body.provider ?? "gemini",
      apiKey: body.apiKey,
      model: body.model,
      ollamaBaseUrl: body.ollamaBaseUrl,
    });

    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Test failed" },
      { status: 500 }
    );
  }
}
