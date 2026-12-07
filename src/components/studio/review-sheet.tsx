"use client";

import React, { useMemo, useState } from "react";
import { format as formatDate } from "date-fns";
import {
  CalendarIcon,
  CheckCircle2,
  GitCommitHorizontal,
  Loader2,
  Save,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import gitpressConfig, { type PublicationId } from "@config";
import {
  computePlatformMetrics,
  type ContentItem,
  type ContentStatus,
  CONTENT_STATUSES,
} from "@/lib/content-model";
import {
  EXCLUSIVITY_RULES,
  type ExclusivityRule,
  PUBLICATION_IDS,
} from "@/lib/experiments-model";
import { useStudio } from "./studio-context";
import { FormatBadge, StatusBadge } from "./format-badges";
import { MarkdownPreview } from "@/components/markdown-preview";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

function parseInitialDate(iso: string): { date?: Date; time: string } {
  if (!iso) return { date: undefined, time: "14:00" };
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return { date: undefined, time: "14:00" };
  const hh = String(parsed.getHours()).padStart(2, "0");
  const mm = String(parsed.getMinutes()).padStart(2, "0");
  return { date: parsed, time: `${hh}:${mm}` };
}

function ReviewSheetForm({ item }: { item: ContentItem }) {
  const { setSelectedItem, saveItem, deleteItem, storageMode, experiments } =
    useStudio();
  const initialSchedule = parseInitialDate(item.frontmatter.publish_date);

  const [title, setTitle] = useState(item.frontmatter.title);
  const [sourceProject, setSourceProject] = useState(item.frontmatter.source_project);
  const [publication, setPublication] = useState<string>(
    item.frontmatter.publication ?? "none"
  );
  const [experimentSlug, setExperimentSlug] = useState<string>(
    item.frontmatter.experiment_slug ?? "none"
  );
  const [exclusivity, setExclusivity] = useState<ExclusivityRule>(
    item.frontmatter.exclusivity ?? "non-exclusive"
  );
  const [tagsInput, setTagsInput] = useState(item.frontmatter.tags.join(", "));
  const [summary, setSummary] = useState(item.frontmatter.summary ?? "");
  const [status, setStatus] = useState<ContentStatus>(item.frontmatter.status);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    initialSchedule.date
  );
  const [timeStr, setTimeStr] = useState(initialSchedule.time);
  const [body, setBody] = useState(item.body);
  const [saving, setSaving] = useState(false);

  const metrics = useMemo(
    () => computePlatformMetrics(item.frontmatter.format, body),
    [item.frontmatter.format, body]
  );

  function combineIsoDate(): string {
    if (!selectedDate) return "";
    const [hours, minutes] = timeStr.split(":").map((n) => Number.parseInt(n, 10));
    const combined = new Date(selectedDate);
    combined.setHours(
      Number.isNaN(hours) ? 14 : hours,
      Number.isNaN(minutes) ? 0 : minutes,
      0,
      0
    );
    return combined.toISOString();
  }

  async function handleSave(targetStatus?: ContentStatus) {
    setSaving(true);
    try {
      const finalStatus = targetStatus ?? status;
      const publishDate = combineIsoDate();
      const updated = await saveItem({
        path: item.path,
        sha: item.sha,
        commitMessage:
          targetStatus === "approved"
            ? `content(${item.frontmatter.format}): approve "${title.trim()}"`
            : `content(${item.frontmatter.format}): update "${title.trim()}"`,
        frontmatter: {
          ...item.frontmatter,
          title: title.trim() || item.frontmatter.title,
          source_project: sourceProject.trim(),
          publication:
            publication !== "none" ? (publication as PublicationId) : undefined,
          experiment_slug:
            experimentSlug !== "none" ? experimentSlug : undefined,
          exclusivity,
          tags: tagsInput
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          summary: summary.trim() || undefined,
          status: finalStatus,
          publish_date: publishDate,
        },
        body,
      });

      if (updated) {
        setStatus(finalStatus);
        setSelectedItem(updated);
        toast.success(
          targetStatus === "approved"
            ? storageMode === "github"
              ? "Approved & committed to GitHub"
              : "Approved & saved to local Git content"
            : storageMode === "github"
              ? "Changes committed to GitHub"
              : "Saved changes locally"
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    await deleteItem(item);
  }

  return (
    <>
      <SheetHeader className="px-5 py-4 border-b border-border bg-muted/20">
        <div className="flex items-center gap-2 pr-8">
          <FormatBadge format={item.frontmatter.format} />
          <StatusBadge status={status} />
          <span className="text-xs font-mono text-muted-foreground truncate">
            {item.path}
          </span>
        </div>
        <SheetTitle className="text-base truncate pt-1">
          {title || item.frontmatter.title}
        </SheetTitle>
        <SheetDescription className="text-xs">
          Review Markdown content, check platform limits, set publish date, and commit directly to Git.
        </SheetDescription>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="review-title" className="text-xs">
              Title
            </Label>
            <Input
              id="review-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Post title"
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="review-project" className="text-xs">
              Source Project
            </Label>
            <Input
              id="review-project"
              value={sourceProject}
              onChange={(e) => setSourceProject(e.target.value)}
              placeholder="e.g. Rust Lexer Engine"
              className="h-8 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="review-tags" className="text-xs">
              Tags (comma separated)
            </Label>
            <Input
              id="review-tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="rust, compilers, nextjs"
              className="h-8 text-sm font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="review-summary" className="text-xs">
              Summary (optional)
            </Label>
            <Input
              id="review-summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short card excerpt"
              className="h-8 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Publication</Label>
            <Select
              value={publication}
              onValueChange={(val) => {
                if (val) setPublication(val);
              }}
            >
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue>
                  {publication === "none"
                    ? "None"
                    : gitpressConfig.publications[publication as PublicationId]?.name}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {PUBLICATION_IDS.map((id) => (
                  <SelectItem key={id} value={id}>
                    {gitpressConfig.publications[id].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Linked Experiment</Label>
            <Select
              value={experimentSlug}
              onValueChange={(val) => {
                if (val) setExperimentSlug(val);
              }}
            >
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue>
                  {experimentSlug === "none"
                    ? "Unlinked"
                    : experiments.find((e) => e.frontmatter.slug === experimentSlug)
                        ?.frontmatter.title ?? experimentSlug}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unlinked</SelectItem>
                {experiments.map((exp) => (
                  <SelectItem key={exp.path} value={exp.frontmatter.slug}>
                    {exp.frontmatter.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Exclusivity</Label>
            <Select
              value={exclusivity}
              onValueChange={(val) => {
                if (val) setExclusivity(val as ExclusivityRule);
              }}
            >
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue>{exclusivity}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {EXCLUSIVITY_RULES.map((rule) => (
                  <SelectItem key={rule} value={rule}>
                    {rule}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {exclusivity === "exclusive-article" && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
            <ShieldAlert className="size-4 shrink-0 mt-0.5" />
            <p>
              <strong>Exclusive Publisher Contract:</strong> Verify publisher reuse terms before publishing full text to your personal blog. Prefer derivative summaries on LinkedIn/X linking to the publisher URL.
            </p>
          </div>
        )}

        <Separator />

        <Tabs defaultValue="editor" className="w-full">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <TabsList>
              <TabsTrigger value="editor">Markdown Editor</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2 text-xs font-mono">
              {item.frontmatter.format === "x-twitter" && metrics.threadParts ? (
                <Badge
                  variant={metrics.isOverLimit ? "destructive" : "secondary"}
                  className="font-mono text-[11px]"
                >
                  {metrics.threadParts.length} tweets · max{" "}
                  {Math.max(...metrics.threadParts.map((p) => p.chars))}/
                  {metrics.limit}
                </Badge>
              ) : metrics.limit ? (
                <Badge
                  variant={metrics.isOverLimit ? "destructive" : "secondary"}
                  className="font-mono text-[11px]"
                >
                  {metrics.charCount.toLocaleString()}/
                  {metrics.limit.toLocaleString()} chars
                </Badge>
              ) : (
                <Badge variant="secondary" className="font-mono text-[11px]">
                  {metrics.wordCount.toLocaleString()} words ·{" "}
                  {metrics.readingTimeMin} min read
                </Badge>
              )}
            </div>
          </div>

          <TabsContent value="editor" className="space-y-3">
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={14}
              className="font-mono text-xs leading-6 min-h-[280px] resize-y"
              placeholder="Write your Markdown post here..."
            />

            {item.frontmatter.format === "x-twitter" && metrics.threadParts && (
              <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Thread Split Preview (<code className="font-mono">---</code> delimiter)
                </p>
                <div className="space-y-2">
                  {metrics.threadParts.map((part) => (
                    <div
                      key={part.index}
                      className="flex items-start justify-between gap-3 rounded-md border border-border bg-background p-2.5 text-xs"
                    >
                      <span className="whitespace-pre-wrap text-foreground/90">
                        {part.text || "(empty tweet)"}
                      </span>
                      <Badge
                        variant={part.overLimit ? "destructive" : "outline"}
                        className="shrink-0 font-mono text-[10px]"
                      >
                        {part.chars}/280
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="preview">
            <div className="rounded-lg border border-border bg-background p-4 min-h-[280px]">
              <MarkdownPreview content={body} />
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <SheetFooter className="border-t border-border bg-muted/20 px-5 py-3.5 flex-col gap-3 sm:flex-col">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">Status</Label>
            <Select
              value={status}
              onValueChange={(val) => {
                if (val) setStatus(val as ContentStatus);
              }}
            >
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {CONTENT_STATUSES.map((st) => (
                  <SelectItem key={st} value={st} className="capitalize">
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-[11px] text-muted-foreground">
              Publish Date
            </Label>
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    variant="outline"
                    className="w-full h-8 justify-start text-left font-normal text-xs"
                  />
                }
              >
                <CalendarIcon className="mr-1.5 size-3.5 text-muted-foreground" />
                {selectedDate ? formatDate(selectedDate, "MMM d, yyyy") : "Pick date"}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-1">
            <Label htmlFor="publish-time" className="text-[11px] text-muted-foreground">
              Time (Local)
            </Label>
            <Input
              id="publish-time"
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className="h-8 text-xs font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 w-full pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void handleDelete()}
            disabled={saving}
            className="text-destructive hover:text-destructive gap-1.5"
          >
            <Trash2 className="size-3.5" />
            Delete
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleSave()}
              disabled={saving}
              className="gap-1.5"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              Save
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => void handleSave("approved")}
              disabled={saving || metrics.isOverLimit}
              className="gap-1.5"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : storageMode === "github" ? (
                <GitCommitHorizontal className="size-3.5" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              Approve &amp; Commit to Git
            </Button>
          </div>
        </div>
      </SheetFooter>
    </>
  );
}

export function ReviewSheet() {
  const { selectedItem, setSelectedItem } = useStudio();

  return (
    <Sheet
      open={Boolean(selectedItem)}
      onOpenChange={(open) => {
        if (!open) setSelectedItem(null);
      }}
    >
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl flex flex-col p-0 gap-0 overflow-hidden"
      >
        {selectedItem && (
          <ReviewSheetForm
            key={`${selectedItem.path}:${selectedItem.sha ?? ""}:${selectedItem.raw.length}`}
            item={selectedItem}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
