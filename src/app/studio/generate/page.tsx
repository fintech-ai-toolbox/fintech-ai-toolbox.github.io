"use client";

import React, { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Copy,
  FileUp,
  FlaskConical,
  FolderGit2,
  Loader2,
  SaveAll,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import type { ContentFormat, PublicationId } from "@config";
import type { GeneratedVariant } from "@/lib/ai-generator";
import {
  buildContentPath,
  computePlatformMetrics,
  CONTENT_FORMATS,
} from "@/lib/content-model";
import { buildExperimentContextForAI } from "@/lib/experiments-model";
import { useStudio } from "@/components/studio/studio-context";
import { FormatBadge } from "@/components/studio/format-badges";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FORMAT_LABELS: Record<ContentFormat | "publisher-pitch", string> = {
  blog: "Blog Post",
  linkedin: "LinkedIn Post",
  "x-twitter": "X Thread",
  newsletter: "Newsletter",
  "publisher-pitch": "Publisher Pitch",
};

function AIGeneratorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedExp = searchParams.get("experiment") ?? "";
  const { vault, saveItem, experiments } = useStudio();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initialExperiment = experiments.find(
    (e) => e.frontmatter.slug === preselectedExp
  );

  const [selectedExperimentSlug, setSelectedExperimentSlug] = useState<string>(
    initialExperiment?.frontmatter.slug ?? "none"
  );
  const [selectedPublication, setSelectedPublication] = useState<
    PublicationId | undefined
  >(initialExperiment?.frontmatter.publication);
  const [githubUrl, setGithubUrl] = useState(
    initialExperiment?.frontmatter.repo_url ?? ""
  );
  const [fetchingGithub, setFetchingGithub] = useState(false);
  const [projectName, setProjectName] = useState(
    initialExperiment?.frontmatter.title ?? ""
  );
  const [sourceNotes, setSourceNotes] = useState(
    initialExperiment ? buildExperimentContextForAI(initialExperiment) : ""
  );
  const [customTone, setCustomTone] = useState("");
  const [selectedFormats, setSelectedFormats] = useState<ContentFormat[]>([
    "blog",
    "linkedin",
    "x-twitter",
    "newsletter",
  ]);
  const [includePublisherPitch, setIncludePublisherPitch] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const [variants, setVariants] = useState<GeneratedVariant[]>([]);
  const [activeTab, setActiveTab] = useState<string>("blog");

  function handleSelectExperiment(slug: string) {
    setSelectedExperimentSlug(slug);
    if (slug === "none") {
      setSelectedPublication(undefined);
      return;
    }
    const exp = experiments.find((e) => e.frontmatter.slug === slug);
    if (!exp) return;
    setSelectedPublication(exp.frontmatter.publication);
    setProjectName(exp.frontmatter.title);
    setGithubUrl(exp.frontmatter.repo_url);
    setSourceNotes(buildExperimentContextForAI(exp));
    toast.success(`Loaded context from experiment "${exp.frontmatter.title}"`);
  }

  function toggleFormat(format: ContentFormat, checked: boolean) {
    setSelectedFormats((prev) =>
      checked
        ? prev.includes(format)
          ? prev
          : [...prev, format]
        : prev.filter((item) => item !== format)
    );
  }

  async function handleFileUpload(file: File | null) {
    if (!file) return;
    const text = await file.text();
    setSourceNotes(text);
    if (!projectName) {
      setProjectName(file.name.replace(/\.(md|markdown|txt)$/i, ""));
    }
    toast.success(`Loaded ${file.name}`);
  }

  async function handleFetchGitHub() {
    if (!githubUrl.trim()) {
      toast.error("Enter a GitHub repository or commit URL first");
      return;
    }
    setFetchingGithub(true);
    try {
      const res = await fetch("/api/github/source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: githubUrl.trim(),
          token: vault.github.token || undefined,
        }),
      });
      const data = (await res.json()) as {
        projectName?: string;
        summaryText?: string;
        error?: string;
      };
      if (!res.ok || !data.summaryText) {
        throw new Error(data.error ?? "Failed to fetch GitHub URL");
      }
      setProjectName(data.projectName ?? "");
      setSourceNotes(data.summaryText);
      toast.success(`Imported context from ${data.projectName}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "GitHub import failed");
    } finally {
      setFetchingGithub(false);
    }
  }

  async function handleGenerate() {
    if (!sourceNotes.trim()) {
      toast.error(
        "Paste study notes, select an experiment, upload a .md file, or import a GitHub URL"
      );
      return;
    }
    if (selectedFormats.length === 0 && !includePublisherPitch) {
      toast.error("Select at least one output format");
      return;
    }

    setGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceNotes,
          projectName,
          formats: selectedFormats,
          includePublisherPitch,
          provider: vault.ai.provider,
          apiKey: vault.ai.apiKey,
          model: vault.ai.model,
          ollamaBaseUrl: vault.ai.ollamaBaseUrl,
          customTone,
        }),
      });
      const data = (await res.json()) as {
        variants?: GeneratedVariant[];
        error?: string;
      };
      if (!res.ok || !data.variants) {
        throw new Error(data.error ?? "Generation failed");
      }
      setVariants(data.variants);
      if (data.variants[0]) {
        setActiveTab(data.variants[0].format);
      }
      const modeLabel =
        data.variants[0]?.mode === "live-ai"
          ? `Generated ${data.variants.length} variants with ${vault.ai.provider}`
          : `Generated ${data.variants.length} structured template drafts (add an AI key in Integrations for live LLM output)`;
      toast.success(modeLabel);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  function updateVariantBody(
    format: ContentFormat | "publisher-pitch",
    nextBody: string
  ) {
    setVariants((prev) =>
      prev.map((v) => (v.format === format ? { ...v, body: nextBody } : v))
    );
  }

  function updateVariantTitle(
    format: ContentFormat | "publisher-pitch",
    nextTitle: string
  ) {
    setVariants((prev) =>
      prev.map((v) => (v.format === format ? { ...v, title: nextTitle } : v))
    );
  }

  async function handleSaveAllDrafts() {
    const saveable = variants.filter(
      (v): v is GeneratedVariant & { format: ContentFormat } =>
        v.format !== "publisher-pitch"
    );
    if (saveable.length === 0) {
      toast.info("Publisher pitches can be copied directly; select content formats to save to content/.");
      return;
    }

    setSavingAll(true);
    try {
      const results = await Promise.all(
        saveable.map((variant) =>
          saveItem({
            path: buildContentPath(variant.format, variant.slug),
            frontmatter: {
              title: variant.title,
              slug: variant.slug,
              format: variant.format,
              ...(selectedPublication ? { publication: selectedPublication } : {}),
              ...(selectedExperimentSlug !== "none"
                ? { experiment_slug: selectedExperimentSlug }
                : {}),
              status: "draft",
              publish_date: "",
              source_project: projectName.trim(),
              tags: variant.tags,
              summary: variant.summary,
            },
            body: variant.body,
          })
        )
      );
      const savedCount = results.filter(Boolean).length;
      if (savedCount > 0) {
        toast.success(`Saved ${savedCount} drafts to content/<format>/`);
        router.push("/studio");
      }
    } finally {
      setSavingAll(false);
    }
  }

  const totalSelected =
    selectedFormats.length + (includePublisherPitch ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Multi-Format AI Generator
          </h1>
          <p className="text-xs text-muted-foreground">
            Turn an Engineering Lab experiment, raw study notes, Markdown files, or GitHub repos into drafts &amp; publisher pitches.
          </p>
        </div>
        <Badge variant="outline" className="font-mono text-xs">
          Provider: {vault.ai.provider} (
          {vault.ai.apiKey || vault.ai.provider === "ollama"
            ? "Live"
            : "Local Template Mode"}
          )
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">Source Material</CardTitle>
            <CardDescription className="text-xs">
              Load an experiment, import a GitHub repository/commit, drop a{" "}
              <code className="font-mono">.md</code> file, or paste raw notes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {experiments.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-xs flex items-center gap-1.5">
                  <FlaskConical className="size-3.5 text-muted-foreground" />
                  Load from Engineering Lab Experiment
                </Label>
                <Select
                  value={selectedExperimentSlug}
                  onValueChange={(val) => {
                    if (val) handleSelectExperiment(val);
                  }}
                >
                  <SelectTrigger className="w-full h-8 text-xs">
                    <SelectValue>
                      {selectedExperimentSlug === "none"
                        ? "Choose an experiment (optional)"
                        : experiments.find(
                            (e) => e.frontmatter.slug === selectedExperimentSlug
                          )?.frontmatter.title ?? selectedExperimentSlug}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (manual input)</SelectItem>
                    {experiments.map((exp) => (
                      <SelectItem key={exp.path} value={exp.frontmatter.slug}>
                        {exp.frontmatter.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="gh-source-url" className="text-xs">
                GitHub Repo or Commit URL
              </Label>
              <div className="flex gap-2">
                <Input
                  id="gh-source-url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo"
                  className="h-8 text-xs font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleFetchGitHub()}
                  disabled={fetchingGithub}
                  className="shrink-0 gap-1.5"
                >
                  {fetchingGithub ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <FolderGit2 className="size-3.5" />
                  )}
                  Fetch
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="gen-project" className="text-xs">
                  Source Project Name
                </Label>
                <Input
                  id="gen-project"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Financial Data Lab"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Upload Markdown</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".md,.markdown,.txt"
                  className="hidden"
                  onChange={(e) => void handleFileUpload(e.target.files?.[0] ?? null)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-8 text-xs gap-1.5"
                >
                  <FileUp className="size-3.5" />
                  Drop / Select .md File
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gen-notes" className="text-xs">
                Raw Study Notes / Draft Input
              </Label>
              <Textarea
                id="gen-notes"
                value={sourceNotes}
                onChange={(e) => setSourceNotes(e.target.value)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleFileUpload(e.dataTransfer.files?.[0] ?? null);
                }}
                rows={7}
                placeholder="Paste architecture notes, benchmarks, snippets, or drag a .md file here..."
                className="font-mono text-xs leading-5"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gen-tone" className="text-xs">
                Optional Tone Override
              </Label>
              <Input
                id="gen-tone"
                value={customTone}
                onChange={(e) => setCustomTone(e.target.value)}
                placeholder="Leave blank to use gitpress.config.ts defaults"
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Target Formats</Label>
              <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-border bg-muted/20 p-3">
                {CONTENT_FORMATS.map((fmt) => {
                  const checked = selectedFormats.includes(fmt);
                  return (
                    <label
                      key={fmt}
                      className="flex items-center gap-2 text-xs font-medium cursor-pointer"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(val) => toggleFormat(fmt, Boolean(val))}
                      />
                      <span>{FORMAT_LABELS[fmt]}</span>
                    </label>
                  );
                })}
                <label className="col-span-2 flex items-center gap-2 text-xs font-medium cursor-pointer pt-1 border-t border-border/60">
                  <Checkbox
                    checked={includePublisherPitch}
                    onCheckedChange={(val) => setIncludePublisherPitch(Boolean(val))}
                  />
                  <span>Publisher Pitch / Proposal Outline (Community Writing Programs)</span>
                </label>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => void handleGenerate()}
              disabled={generating}
              className="w-full gap-2"
            >
              {generating ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              Generate {totalSelected} Variant{totalSelected === 1 ? "" : "s"}
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Output Preview</CardTitle>
              <CardDescription className="text-xs">
                Tweak every generated channel variant before writing to{" "}
                <code className="font-mono">content/&lt;format&gt;/&lt;slug&gt;.md</code>.
              </CardDescription>
            </div>
            {variants.length > 0 && (
              <Button
                size="sm"
                onClick={() => void handleSaveAllDrafts()}
                disabled={savingAll}
                className="gap-1.5 shrink-0"
              >
                {savingAll ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <SaveAll className="size-3.5" />
                )}
                Save All as Drafts
              </Button>
            )}
          </CardHeader>

          <CardContent>
            {variants.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 px-6 text-center space-y-2">
                <Wand2 className="size-7 text-muted-foreground/70" />
                <p className="text-sm font-medium text-foreground">
                  No variants generated yet
                </p>
                <p className="text-xs text-muted-foreground max-w-sm">
                  Select an experiment or paste your study notes on the left, pick your target formats, and click Generate.
                </p>
              </div>
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-3 flex-wrap h-auto">
                  {variants.map((v) => (
                    <TabsTrigger key={v.format} value={v.format}>
                      {FORMAT_LABELS[v.format]}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {variants.map((variant) => {
                  const isPitch = variant.format === "publisher-pitch";
                  const metrics = !isPitch
                    ? computePlatformMetrics(
                        variant.format as ContentFormat,
                        variant.body
                      )
                    : null;

                  return (
                    <TabsContent
                      key={variant.format}
                      value={variant.format}
                      className="space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {isPitch ? (
                            <Badge variant="secondary" className="text-xs">
                              Publisher Pitch
                            </Badge>
                          ) : (
                            <FormatBadge format={variant.format as ContentFormat} />
                          )}
                          <span className="text-xs font-mono text-muted-foreground">
                            {isPitch
                              ? "Copy & paste into publisher submission form"
                              : buildContentPath(
                                  variant.format as ContentFormat,
                                  variant.slug
                                )}
                          </span>
                        </div>

                        {isPitch ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs gap-1.5"
                            onClick={() => {
                              void navigator.clipboard.writeText(variant.body);
                              toast.success("Publisher pitch copied to clipboard");
                            }}
                          >
                            <Copy className="size-3" />
                            Copy Pitch
                          </Button>
                        ) : (
                          metrics && (
                            <Badge
                              variant={metrics.isOverLimit ? "destructive" : "secondary"}
                              className="font-mono text-[11px]"
                            >
                              {variant.format === "x-twitter" && metrics.threadParts
                                ? `${metrics.threadParts.length} tweets · max ${Math.max(
                                    ...metrics.threadParts.map((p) => p.chars)
                                  )}/280`
                                : metrics.limit
                                  ? `${metrics.charCount.toLocaleString()}/${metrics.limit.toLocaleString()} chars`
                                  : `${metrics.wordCount} words`}
                            </Badge>
                          )
                        )}
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Title</Label>
                        <Input
                          value={variant.title}
                          onChange={(e) =>
                            updateVariantTitle(variant.format, e.target.value)
                          }
                          className="h-8 text-xs"
                        />
                      </div>

                      <Textarea
                        value={variant.body}
                        onChange={(e) =>
                          updateVariantBody(variant.format, e.target.value)
                        }
                        rows={15}
                        className="font-mono text-xs leading-6"
                      />
                    </TabsContent>
                  );
                })}
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AIGeneratorPage() {
  return (
    <Suspense
      fallback={
        <div className="text-xs text-muted-foreground py-12 text-center">
          Loading AI Generator...
        </div>
      }
    >
      <AIGeneratorInner />
    </Suspense>
  );
}
