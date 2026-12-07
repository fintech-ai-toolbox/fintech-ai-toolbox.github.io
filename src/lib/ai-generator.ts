import gitpressConfig, {
  type AIProviderId,
  type ContentFormat,
} from "@config";
import { slugify } from "./content-model";

export interface GenerateContentRequest {
  sourceNotes: string;
  projectName?: string;
  formats: ContentFormat[];
  includePublisherPitch?: boolean;
  provider: AIProviderId;
  apiKey?: string;
  model?: string;
  ollamaBaseUrl?: string;
  customTone?: string;
}

export interface GeneratedVariant {
  format: ContentFormat | "publisher-pitch";
  title: string;
  slug: string;
  summary: string;
  tags: string[];
  body: string;
  mode: "live-ai" | "local-template";
}

export const DEFAULT_MODELS: Record<AIProviderId, string> = {
  gemini: "gemini-2.5-flash",
  openai: "gpt-4o-mini",
  anthropic: "claude-3-5-sonnet-latest",
  ollama: "llama3.2",
};

export function buildSystemPromptForFormat(
  format: ContentFormat | "publisher-pitch",
  customTone?: string
): string {
  const tone =
    customTone?.trim() ||
    (format === "publisher-pitch"
      ? "concise, commercial-ready technical editorial pitch for community writing programs"
      : gitpressConfig.promptTones[format]);

  switch (format) {
    case "publisher-pitch":
      return [
        "You are an experienced technical author pitching a hands-on engineering tutorial to a developer community writing program (e.g. Airbyte, InfoQ, Baeldung, Supabase).",
        `Tone & style: ${tone}`,
        "Requirements:",
        "- Structure clearly with: Proposed Title, Target Audience, Market Problem Solved, Reproducible GitHub Lab Scope, Detailed Section Outline (5-6 headings), and Expected Takeaways.",
        "- Keep it crisp, concrete, and ready to paste into a publisher submission form.",
        "- Return ONLY the Markdown pitch (no YAML frontmatter).",
      ].join("\n");
    case "blog":
      return [
        "You are an expert staff software engineer writing a deep technical blog post.",
        `Tone & style: ${tone}`,
        "Requirements:",
        "- Start with a clear Markdown `# Title` and a concise framing intro.",
        "- Include concrete architecture takeaways, trade-offs, and fenced code blocks where helpful.",
        "- Return ONLY the Markdown body (no YAML frontmatter).",
      ].join("\n");
    case "linkedin":
      return [
        "You are an engineering leader crafting a high-signal LinkedIn post.",
        `Tone & style: ${tone}`,
        "Requirements:",
        "- Keep total length strictly under 2,800 characters (LinkedIn hard limit is 3,000).",
        "- Open with a sharp 1-2 line hook, use short scannable paragraphs and 3-5 bulleted learnings, and end with an engaging question.",
        "- Return ONLY plain text / light Markdown bullets (no YAML frontmatter).",
      ].join("\n");
    case "x-twitter":
      return [
        "You are a developer advocate writing a concise technical thread for X (Twitter).",
        `Tone & style: ${tone}`,
        "Requirements:",
        "- Split every tweet in the thread with a line containing ONLY `---`.",
        "- Keep EVERY individual tweet strictly under 270 characters (hard limit 280).",
        "- Produce 4 to 6 high-signal tweets numbered `1/`, `2/`, etc.",
        "- Return ONLY the thread text separated by `---` (no YAML frontmatter).",
      ].join("\n");
    case "newsletter":
      return [
        "You are writing a personal developer newsletter issue.",
        `Tone & style: ${tone}`,
        "Requirements:",
        "- Include a warm greeting, 2-3 clear `##` sections, and a concise closing takeaway.",
        "- Return ONLY the Markdown body (no YAML frontmatter).",
      ].join("\n");
  }
}

export function extractHeuristicTitle(
  sourceNotes: string,
  projectName?: string
): string {
  const heading = sourceNotes.match(/^#\s+(.+)$/m);
  if (heading?.[1]) return heading[1].trim().slice(0, 90);

  if (projectName && projectName.trim()) {
    return `${projectName.trim()}: Architecture & Engineering Notes`;
  }

  const firstLine = sourceNotes
    .split(/\n+/)
    .map((line) => line.replace(/^[-*#>\s]+/, "").trim())
    .find((line) => line.length > 8);

  if (firstLine) {
    return firstLine.slice(0, 80);
  }
  return "Engineering Deep Dive";
}

export function extractHeuristicTags(
  sourceNotes: string,
  projectName?: string
): string[] {
  const candidates = [
    "rust",
    "typescript",
    "nextjs",
    "react",
    "git",
    "github",
    "java",
    "python",
    "ai",
    "compilers",
    "architecture",
    "performance",
    "open-source",
    "devtools",
  ];
  const lower = `${projectName ?? ""} ${sourceNotes}`.toLowerCase();
  const matched = candidates.filter((tag) => lower.includes(tag.replace("-", " ")) || lower.includes(tag));
  return matched.length > 0 ? matched.slice(0, 4) : ["engineering", "devtools"];
}

function buildDeterministicTemplate(
  format: ContentFormat | "publisher-pitch",
  title: string,
  sourceNotes: string,
  projectName?: string
): string {
  const bullets = sourceNotes
    .split(/\n+/)
    .map((l) => l.replace(/^[-*#>\s]+/, "").trim())
    .filter((l) => l.length > 12)
    .slice(0, 5);

  const safeBullets =
    bullets.length > 0
      ? bullets
      : [
          "Focused on deterministic design with minimal operational overhead.",
          "Kept data portable in plain Markdown and Git history.",
          "Automated repetitive verification and publishing pipelines.",
        ];

  const projectLabel = projectName?.trim() || "this project";

  if (format === "publisher-pitch") {
    return [
      `# Editorial Pitch: ${title}`,
      "",
      "## 1. Market Problem & Why Now",
      `Engineering teams building with **${projectLabel}** frequently run into real-world reliability and integration gaps that generic quickstarts ignore.`,
      "",
      "## 2. Reproducible GitHub Companion Lab",
      "- Synthetic dataset + Docker Compose one-command setup",
      "- Automated verification tests and measurable outcomes",
      "",
      "## 3. Proposed Article Outline",
      ...safeBullets.map((b, i) => `${i + 1}. ${b}`),
      "",
      "## 4. Target Reader & Takeaway",
      "Senior/Staff engineers who want a production-minded reference architecture they can clone and run locally in under 5 minutes.",
    ].join("\n");
  }

  if (format === "blog") {
    return [
      `# ${title}`,
      "",
      `While building **${projectLabel}**, we distilled a set of practical architecture lessons worth documenting in full.`,
      "",
      "## Key Engineering Takeaways",
      "",
      ...safeBullets.map((b, i) => `${i + 1}. **Lesson ${i + 1}:** ${b}`),
      "",
      "## Raw Technical Context",
      "",
      "```text",
      sourceNotes.trim().slice(0, 900),
      "```",
      "",
      "## What's Next",
      "",
      "Refine the code examples, add benchmark figures, and flip the status to **Approved** to schedule publication.",
    ].join("\n");
  }

  if (format === "linkedin") {
    return [
      `We just wrapped up a key milestone on ${projectLabel} — here is what stood out.`,
      "",
      `${title}`,
      "",
      "Key takeaways from the build:",
      "",
      ...safeBullets.slice(0, 4).map((b) => `- ${b.slice(0, 200)}`),
      "",
      "Keeping the workflow simple, verifiable, and version-controlled paid off immediately.",
      "",
      "How are you structuring your engineering writing and release workflow right now?",
    ].join("\n");
  }

  if (format === "x-twitter") {
    const t1 = `1/ ${title.slice(0, 210)}\n\nKey lessons from building ${projectLabel}:`.slice(0, 275);
    const middle = safeBullets.slice(0, 3).map((b, idx) =>
      `${idx + 2}/ ${b}`.slice(0, 275)
    );
    const closing = `${middle.length + 2}/ Full technical notes and source code are tracked directly in Git via GitPress Studio.`.slice(0, 275);
    return [t1, ...middle, closing].join("\n---\n");
  }

  return [
    "Hey there,",
    "",
    `This issue unpacks what I learned working on **${projectLabel}** (${title}).`,
    "",
    "## Highlights",
    "",
    ...safeBullets.map((b) => `- ${b}`),
    "",
    "## Takeaway",
    "",
    "Ship small, inspectable artifacts directly in Git so your writing evolves alongside your code.",
    "",
    `Best,\n${gitpressConfig.site.author}`,
  ].join("\n");
}

async function callProviderLLM(
  provider: AIProviderId,
  systemPrompt: string,
  userPrompt: string,
  options: { apiKey?: string; model?: string; ollamaBaseUrl?: string }
): Promise<string> {
  const model = options.model?.trim() || DEFAULT_MODELS[provider];

  if (provider === "gemini") {
    if (!options.apiKey) throw new Error("Missing Gemini API key");
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(options.apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.6 },
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini API error (${res.status}): ${await res.text()}`);
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
    if (!text) throw new Error("Gemini returned an empty response");
    return text;
  }

  if (provider === "openai") {
    if (!options.apiKey) throw new Error("Missing OpenAI API key");
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${options.apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    if (!res.ok) {
      throw new Error(`OpenAI API error (${res.status}): ${await res.text()}`);
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("OpenAI returned an empty response");
    return text;
  }

  if (provider === "anthropic") {
    if (!options.apiKey) throw new Error("Missing Anthropic API key");
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": options.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
    if (!res.ok) {
      throw new Error(`Anthropic API error (${res.status}): ${await res.text()}`);
    }
    const data = (await res.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };
    const text = data.content
      ?.filter((c) => c.type === "text")
      .map((c) => c.text ?? "")
      .join("")
      .trim();
    if (!text) throw new Error("Anthropic returned an empty response");
    return text;
  }

  const baseUrl = (options.ollamaBaseUrl?.trim() || "http://localhost:11434").replace(/\/+$/, "");
  const res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`Ollama API error (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as { message?: { content?: string } };
  const text = data.message?.content?.trim();
  if (!text) throw new Error("Ollama returned an empty response");
  return text;
}

export async function generateMultiFormatContent(
  req: GenerateContentRequest
): Promise<GeneratedVariant[]> {
  const title = extractHeuristicTitle(req.sourceNotes, req.projectName);
  const slug = slugify(title);
  const tags = extractHeuristicTags(req.sourceNotes, req.projectName);
  const hasLiveCredentials =
    req.provider === "ollama"
      ? Boolean(req.ollamaBaseUrl?.trim())
      : Boolean(req.apiKey?.trim());

  const userPrompt = [
    req.projectName ? `Source Project: ${req.projectName}` : "",
    `Suggested Title: ${title}`,
    "Raw Study Notes / Source Material:",
    req.sourceNotes.trim(),
  ]
    .filter(Boolean)
    .join("\n\n");

  const targetFormats: Array<ContentFormat | "publisher-pitch"> = [
    ...req.formats,
    ...(req.includePublisherPitch ? (["publisher-pitch"] as const) : []),
  ];

  const results = await Promise.all(
    targetFormats.map(async (format): Promise<GeneratedVariant> => {
      const systemPrompt = buildSystemPromptForFormat(format, req.customTone);
      const formatLabel =
        format === "publisher-pitch"
          ? "Publisher Pitch"
          : gitpressConfig.formats[format].label;
      if (hasLiveCredentials) {
        const body = await callProviderLLM(req.provider, systemPrompt, userPrompt, {
          apiKey: req.apiKey,
          model: req.model,
          ollamaBaseUrl: req.ollamaBaseUrl,
        });
        return {
          format,
          title,
          slug,
          summary: `${formatLabel} draft generated via ${req.provider}.`,
          tags,
          body,
          mode: "live-ai",
        };
      }

      const body = buildDeterministicTemplate(
        format,
        title,
        req.sourceNotes,
        req.projectName
      );
      return {
        format,
        title,
        slug,
        summary: `${formatLabel} draft structured from your notes (configure an AI key in Integrations for live LLM output).`,
        tags,
        body,
        mode: "local-template",
      };
    })
  );

  return results;
}

export async function testAIProviderConnection(params: {
  provider: AIProviderId;
  apiKey?: string;
  model?: string;
  ollamaBaseUrl?: string;
}): Promise<{ ok: boolean; message: string }> {
  try {
    if (params.provider === "ollama") {
      const base = (params.ollamaBaseUrl?.trim() || "http://localhost:11434").replace(/\/+$/, "");
      const res = await fetch(`${base}/api/tags`);
      if (!res.ok) return { ok: false, message: `Ollama responded with ${res.status}` };
      return { ok: true, message: "Connected to local Ollama instance" };
    }

    if (!params.apiKey?.trim()) {
      return { ok: false, message: "API key is missing" };
    }

    const reply = await callProviderLLM(
      params.provider,
      "Reply with a single word: OK",
      "Health check ping",
      params
    );
    return { ok: true, message: `Connected (${reply.slice(0, 24)})` };
  } catch (err: unknown) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Provider connection failed",
    };
  }
}
