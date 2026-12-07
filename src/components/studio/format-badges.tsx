"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import type { ContentFormat } from "@config";
import type { ContentStatus } from "@/lib/content-model";

const FORMAT_STYLES: Record<ContentFormat, { label: string; className: string }> = {
  blog: {
    label: "Blog",
    className: "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  linkedin: {
    label: "LinkedIn",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  "x-twitter": {
    label: "X Thread",
    className: "border-zinc-500/30 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300",
  },
  newsletter: {
    label: "Newsletter",
    className: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
};

const STATUS_STYLES: Record<ContentStatus, { label: string; className: string }> = {
  draft: {
    label: "Draft",
    className: "border-zinc-400/40 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300",
  },
  review: {
    label: "Review",
    className: "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300",
  },
  approved: {
    label: "Approved",
    className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  },
  published: {
    label: "Published",
    className: "border-indigo-500/40 bg-indigo-500/15 text-indigo-800 dark:text-indigo-300",
  },
};

export function FormatBadge({ format }: { format: ContentFormat }) {
  const cfg = FORMAT_STYLES[format];
  return (
    <Badge variant="outline" className={`font-medium ${cfg.className}`}>
      {cfg.label}
    </Badge>
  );
}

export function StatusBadge({ status }: { status: ContentStatus }) {
  const cfg = STATUS_STYLES[status];
  return (
    <Badge variant="outline" className={`font-medium ${cfg.className}`}>
      {cfg.label}
    </Badge>
  );
}
