import { NextRequest, NextResponse } from "next/server";
import { type AIProviderId, type ContentFormat } from "@config";
import { generateMultiFormatContent } from "@/lib/ai-generator";
import { isContentFormat } from "@/lib/content-model";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sourceNotes?: string;
      projectName?: string;
      formats?: unknown[];
      includePublisherPitch?: boolean;
      provider?: AIProviderId;
      apiKey?: string;
      model?: string;
      ollamaBaseUrl?: string;
      customTone?: string;
    };

    if (!body.sourceNotes || !body.sourceNotes.trim()) {
      return NextResponse.json(
        { error: "Please provide raw study notes, a Markdown file, or a GitHub URL." },
        { status: 400 }
      );
    }

    const formats: ContentFormat[] = Array.isArray(body.formats)
      ? body.formats.filter(isContentFormat)
      : ["blog", "linkedin", "x-twitter"];

    if (formats.length === 0) {
      return NextResponse.json(
        { error: "Select at least one target format to generate." },
        { status: 400 }
      );
    }

    const variants = await generateMultiFormatContent({
      sourceNotes: body.sourceNotes,
      projectName: body.projectName,
      formats,
      includePublisherPitch: Boolean(body.includePublisherPitch),
      provider: body.provider ?? "gemini",
      apiKey: body.apiKey,
      model: body.model,
      ollamaBaseUrl: body.ollamaBaseUrl,
      customTone: body.customTone,
    });

    return NextResponse.json({ variants });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Generation failed" },
      { status: 500 }
    );
  }
}
