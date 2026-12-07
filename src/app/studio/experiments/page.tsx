"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CircleDashed,
  DollarSign,
  ExternalLink,
  FlaskConical,
  Loader2,
  Plus,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import gitpressConfig, { type PublicationId } from "@config";
import { slugify } from "@/lib/content-model";
import {
  EXCLUSIVITY_RULES,
  EXPERIMENT_STAGES,
  type ExclusivityRule,
  type ExperimentItem,
  type ExperimentStage,
  MONETIZATION_STATUSES,
  type MonetizationOpportunity,
  type MonetizationStatus,
  PUBLICATION_IDS,
} from "@/lib/experiments-model";
import { useStudio } from "@/components/studio/studio-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const EMPTY_OPPORTUNITY: MonetizationOpportunity = {
  publisher: "",
  program: "",
  product: "",
  problem: "",
  deliverable: "Reproducible technical tutorial",
  exclusivity: "exclusive-article",
  compensation: "Per program terms",
  status: "research",
};

const MONETIZATION_BADGE_STYLES: Record<MonetizationStatus, string> = {
  research: "border-zinc-400/40 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300",
  pitch: "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300",
  accepted: "border-blue-500/40 bg-blue-500/15 text-blue-800 dark:text-blue-300",
  published: "border-indigo-500/40 bg-indigo-500/15 text-indigo-800 dark:text-indigo-300",
  paid: "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
};

function ExperimentEditorForm({
  experiment,
  onClose,
}: {
  experiment: ExperimentItem | null;
  onClose: () => void;
}) {
  const { saveExperiment, deleteExperiment } = useStudio();
  const fm = experiment?.frontmatter;

  const [title, setTitle] = useState(fm?.title ?? "");
  const [publication, setPublication] = useState<PublicationId>(
    fm?.publication ?? "financial-engineering"
  );
  const [stage, setStage] = useState<ExperimentStage>(fm?.stage ?? "research");
  const [problem, setProblem] = useState(fm?.problem ?? "");
  const [repoUrl, setRepoUrl] = useState(fm?.repo_url ?? "");
  const [learningGoalsText, setLearningGoalsText] = useState(
    (fm?.learning_goals ?? []).join("\n")
  );
  const [evidence, setEvidence] = useState(
    fm?.evidence ?? {
      reproducible_docker: false,
      automated_tests: false,
      benchmarks_recorded: false,
    }
  );
  const [monetization, setMonetization] = useState<MonetizationOpportunity[]>(
    fm?.monetization && fm.monetization.length > 0
      ? fm.monetization
      : [{ ...EMPTY_OPPORTUNITY }]
  );
  const [body, setBody] = useState(experiment?.body ?? "");
  const [saving, setSaving] = useState(false);

  function updateOpp<K extends keyof MonetizationOpportunity>(
    idx: number,
    key: K,
    value: MonetizationOpportunity[K]
  ) {
    setMonetization((prev) =>
      prev.map((op, i) => (i === idx ? { ...op, [key]: value } : op))
    );
  }

  function addOpp() {
    setMonetization((prev) => [...prev, { ...EMPTY_OPPORTUNITY }]);
  }

  function removeOpp(idx: number) {
    setMonetization((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave() {
    if (!title.trim()) {
      toast.error("Experiment title is required");
      return;
    }
    const validOpps = monetization.filter(
      (op) => op.publisher.trim() || op.program.trim()
    );
    if (validOpps.length === 0) {
      toast.error(
        "Add at least one monetization opportunity (even in 'research' status) before saving"
      );
      return;
    }

    setSaving(true);
    try {
      const saved = await saveExperiment({
        path: experiment?.path,
        sha: experiment?.sha,
        frontmatter: {
          title: title.trim(),
          slug: fm?.slug || slugify(title),
          publication,
          stage,
          problem: problem.trim(),
          learning_goals: learningGoalsText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          repo_url: repoUrl.trim(),
          evidence,
          monetization: validOpps,
        },
        body,
      });
      if (saved) {
        toast.success(`Saved experiment "${saved.frontmatter.title}"`);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!experiment) return;
    const ok = await deleteExperiment(experiment);
    if (ok) onClose();
  }

  return (
    <>
      <SheetHeader className="px-5 py-4 border-b border-border bg-muted/20">
        <SheetTitle className="text-base">
          {experiment ? `Edit Experiment: ${fm?.title}` : "New Engineering Lab Experiment"}
        </SheetTitle>
        <SheetDescription className="text-xs">
          Define the market pain point, verifiable GitHub evidence, and at least one monetization route before investing deep build time.
        </SheetDescription>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="exp-title" className="text-xs">
            Experiment / Initiative Name
          </Label>
          <Input
            id="exp-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Financial Data Integration Lab"
            className="h-8 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Thematic Publication</Label>
            <Select
              value={publication}
              onValueChange={(val) => {
                if (val) setPublication(val as PublicationId);
              }}
            >
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue>
                  {gitpressConfig.publications[publication].name}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PUBLICATION_IDS.map((id) => (
                  <SelectItem key={id} value={id}>
                    {gitpressConfig.publications[id].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Experiment Stage</Label>
            <Select
              value={stage}
              onValueChange={(val) => {
                if (val) setStage(val as ExperimentStage);
              }}
            >
              <SelectTrigger className="w-full h-8 text-xs capitalize">
                <SelectValue>{stage}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {EXPERIMENT_STAGES.map((st) => (
                  <SelectItem key={st} value={st} className="capitalize">
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="exp-problem" className="text-xs">
            Market Pain Point / Problem Statement
          </Label>
          <Textarea
            id="exp-problem"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            rows={2}
            placeholder="What concrete production or financial engineering pain does this lab solve?"
            className="text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="exp-repo" className="text-xs">
              GitHub Lab Repository URL
            </Label>
            <Input
              id="exp-repo"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/you/lab-repo"
              className="h-8 font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exp-goals" className="text-xs">
              Learning Goals (one per line)
            </Label>
            <Textarea
              id="exp-goals"
              value={learningGoalsText}
              onChange={(e) => setLearningGoalsText(e.target.value)}
              rows={3}
              placeholder="Incremental sync\nSchema evolution\nData validation"
              className="text-xs font-mono"
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-2">
          <p className="text-xs font-medium">Open-Source Evidence Checklist</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <label className="flex items-center justify-between gap-2 rounded border border-border bg-background px-2.5 py-1.5">
              <span>Docker Compose</span>
              <Switch
                checked={evidence.reproducible_docker}
                onCheckedChange={(checked) =>
                  setEvidence({ ...evidence, reproducible_docker: Boolean(checked) })
                }
              />
            </label>
            <label className="flex items-center justify-between gap-2 rounded border border-border bg-background px-2.5 py-1.5">
              <span>Automated Tests</span>
              <Switch
                checked={evidence.automated_tests}
                onCheckedChange={(checked) =>
                  setEvidence({ ...evidence, automated_tests: Boolean(checked) })
                }
              />
            </label>
            <label className="flex items-center justify-between gap-2 rounded border border-border bg-background px-2.5 py-1.5">
              <span>Benchmarks</span>
              <Switch
                checked={evidence.benchmarks_recorded}
                onCheckedChange={(checked) =>
                  setEvidence({ ...evidence, benchmarks_recorded: Boolean(checked) })
                }
              />
            </label>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold flex items-center gap-1.5">
                <DollarSign className="size-3.5 text-emerald-600" />
                Monetization Opportunities (Required ≥ 1)
              </p>
              <p className="text-[11px] text-muted-foreground">
                Track multiple routes (publisher program, consulting, workshop) and enforce contract exclusivity.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addOpp}
              className="gap-1 text-xs h-7"
            >
              <Plus className="size-3" />
              Add Route
            </Button>
          </div>

          {monetization.map((op, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-border bg-muted/15 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-semibold text-muted-foreground">
                  Opportunity #{idx + 1}
                </span>
                {monetization.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeOpp(idx)}
                    aria-label="Remove opportunity"
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Input
                  value={op.publisher}
                  onChange={(e) => updateOpp(idx, "publisher", e.target.value)}
                  placeholder="Publisher (e.g. Airbyte)"
                  className="h-8 text-xs"
                />
                <Input
                  value={op.program}
                  onChange={(e) => updateOpp(idx, "program", e.target.value)}
                  placeholder="Program (e.g. Write for Community)"
                  className="h-8 text-xs"
                />
                <Input
                  value={op.product}
                  onChange={(e) => updateOpp(idx, "product", e.target.value)}
                  placeholder="Promoted Product"
                  className="h-8 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  value={op.deliverable}
                  onChange={(e) => updateOpp(idx, "deliverable", e.target.value)}
                  placeholder="Expected Deliverable (e.g. Reproducible tutorial)"
                  className="h-8 text-xs"
                />
                <Input
                  value={op.compensation}
                  onChange={(e) => updateOpp(idx, "compensation", e.target.value)}
                  placeholder="Potential Compensation / Terms"
                  className="h-8 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Select
                  value={op.exclusivity}
                  onValueChange={(val) => {
                    if (val) updateOpp(idx, "exclusivity", val as ExclusivityRule);
                  }}
                >
                  <SelectTrigger className="w-full h-8 text-xs">
                    <SelectValue>{op.exclusivity}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {EXCLUSIVITY_RULES.map((rule) => (
                      <SelectItem key={rule} value={rule}>
                        {rule}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={op.status}
                  onValueChange={(val) => {
                    if (val) updateOpp(idx, "status", val as MonetizationStatus);
                  }}
                >
                  <SelectTrigger className="w-full h-8 text-xs capitalize">
                    <SelectValue>{op.status}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {MONETIZATION_STATUSES.map((st) => (
                      <SelectItem key={st} value={st} className="capitalize">
                        {st}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="exp-notes" className="text-xs">
            Lab Notes &amp; Architecture Evidence (Markdown)
          </Label>
          <Textarea
            id="exp-notes"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={5}
            placeholder="Record benchmark numbers, architecture notes, and lessons learned..."
            className="font-mono text-xs"
          />
        </div>
      </div>

      <SheetFooter className="border-t border-border bg-muted/20 px-5 py-3 flex-row justify-between items-center">
        {experiment ? (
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
        ) : (
          <div />
        )}
        <Button
          type="button"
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
          Save Experiment to Git
        </Button>
      </SheetFooter>
    </>
  );
}

export default function ExperimentsPage() {
  const { experiments, items } = useStudio();
  const [publicationFilter, setPublicationFilter] = useState<string>("all");
  const [editing, setEditing] = useState<ExperimentItem | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filtered = useMemo(() => {
    if (publicationFilter === "all") return experiments;
    return experiments.filter(
      (exp) => exp.frontmatter.publication === publicationFilter
    );
  }, [experiments, publicationFilter]);

  function openNew() {
    setEditing(null);
    setSheetOpen(true);
  }

  function openEdit(exp: ExperimentItem) {
    setEditing(exp);
    setSheetOpen(true);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Experiments &amp; Monetization
          </h1>
          <p className="text-xs text-muted-foreground">
            Learn. Build. Document. Publish. — Anchor every technical study to a market pain point, GitHub evidence, and optional publishing or monetization routes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={publicationFilter}
            onValueChange={(val) => {
              if (val) setPublicationFilter(val);
            }}
          >
            <SelectTrigger className="w-52 h-8 text-xs">
              <SelectValue>
                {publicationFilter === "all"
                  ? "All Publications"
                  : gitpressConfig.publications[publicationFilter as PublicationId]?.name}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Publications</SelectItem>
              {PUBLICATION_IDS.map((id) => (
                <SelectItem key={id} value={id}>
                  {gitpressConfig.publications[id].name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button size="sm" onClick={openNew} className="gap-1.5">
            <Plus className="size-3.5" />
            New Experiment
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <FlaskConical className="size-7 mx-auto text-muted-foreground/70" />
            <p className="text-sm font-medium">No experiments tracked yet</p>
            <p className="text-xs text-muted-foreground">
              Start by recording a market problem and monetization opportunity before coding.
            </p>
            <Button size="sm" variant="outline" onClick={openNew} className="mt-2">
              Create First Experiment
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filtered.map((exp) => {
            const fm = exp.frontmatter;
            const pub = gitpressConfig.publications[fm.publication];
            const linkedPosts = items.filter(
              (item) => item.frontmatter.experiment_slug === fm.slug
            );
            const hasExclusive = fm.monetization.some(
              (m) => m.exclusivity === "exclusive-article"
            );

            return (
              <Card key={exp.path} className="hover:border-foreground/30 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="text-[11px]">
                          {pub.name}
                        </Badge>
                        <Badge variant="outline" className="capitalize text-[11px] font-mono">
                          {fm.stage}
                        </Badge>
                        <Badge variant="outline" className="text-[11px] font-mono">
                          {linkedPosts.length} linked draft{linkedPosts.length === 1 ? "" : "s"}
                        </Badge>
                        {hasExclusive && (
                          <Badge
                            variant="outline"
                            className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-[11px] gap-1"
                          >
                            <ShieldAlert className="size-3" />
                            Exclusivity rule active
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-base pt-1">{fm.title}</CardTitle>
                      {fm.problem && (
                        <CardDescription className="text-xs leading-relaxed">
                          {fm.problem}
                        </CardDescription>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/studio/generate?experiment=${encodeURIComponent(fm.slug)}`}>
                        <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                          <Sparkles className="size-3.5" />
                          Generate Content
                        </Button>
                      </Link>
                      <Button size="sm" variant="secondary" onClick={() => openEdit(exp)} className="text-xs">
                        Edit Lab
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-0">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      {fm.evidence.reproducible_docker ? (
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                      ) : (
                        <CircleDashed className="size-3.5" />
                      )}
                      Docker Compose
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {fm.evidence.automated_tests ? (
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                      ) : (
                        <CircleDashed className="size-3.5" />
                      )}
                      Tests
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {fm.evidence.benchmarks_recorded ? (
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                      ) : (
                        <CircleDashed className="size-3.5" />
                      )}
                      Benchmarks
                    </span>
                    {fm.repo_url && (
                      <a
                        href={fm.repo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] hover:text-foreground underline underline-offset-2"
                      >
                        GitHub Repo
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Monetization Routes ({fm.monetization.length})
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {fm.monetization.map((op, idx) => (
                        <div
                          key={idx}
                          className="rounded-md border border-border bg-muted/20 px-3 py-2 text-xs flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-medium text-foreground truncate">
                              {op.publisher} {op.program ? `· ${op.program}` : ""}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              {op.deliverable} · <span className="font-mono">{op.exclusivity}</span>
                            </div>
                          </div>
                          <Badge
                            variant="outline"
                            className={`capitalize shrink-0 text-[10px] ${MONETIZATION_BADGE_STYLES[op.status]}`}
                          >
                            {op.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-2xl flex flex-col p-0 gap-0 overflow-hidden"
        >
          {sheetOpen && (
            <ExperimentEditorForm
              key={editing ? `${editing.path}:${editing.raw.length}` : "new-experiment"}
              experiment={editing}
              onClose={() => setSheetOpen(false)}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
