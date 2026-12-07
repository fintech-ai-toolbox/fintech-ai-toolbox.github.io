"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ExternalLink,
  FlaskConical,
  GitBranch,
  LayoutList,
  Lock,
  Plus,
  RefreshCw,
  Settings2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import gitpressConfig from "@config";
import { useStudio } from "./studio-context";
import { ReviewSheet } from "./review-sheet";
import { NewPostDialog } from "./new-post-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const NAV_ITEMS = [
  { href: "/studio", label: "Content Queue", icon: LayoutList },
  { href: "/studio/experiments", label: "Experiments & Labs", icon: FlaskConical },
  { href: "/studio/generate", label: "AI Generator", icon: Sparkles },
  { href: "/studio/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/studio/integrations", label: "Integrations", icon: Settings2 },
];

export function StudioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    vault,
    storageMode,
    loadingItems,
    refreshItems,
    setNewPostOpen,
    authState,
    unlockStudio,
    lockStudio,
  } = useStudio();

  const [passphrase, setPassphrase] = useState("");
  const [unlocking, setUnlocking] = useState(false);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setUnlocking(true);
    try {
      const ok = await unlockStudio(passphrase);
      if (!ok) {
        toast.error("Invalid passphrase");
      } else {
        setPassphrase("");
        toast.success("Studio unlocked");
      }
    } finally {
      setUnlocking(false);
    }
  }

  if (!authState.checking && authState.required && !authState.authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20 p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <div className="flex items-center gap-2 text-foreground mb-1">
              <Lock className="size-4" />
              <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                Protected Admin Studio
              </span>
            </div>
            <CardTitle>{gitpressConfig.site.name}</CardTitle>
            <CardDescription>
              Enter your configured{" "}
              <code className="font-mono text-xs">GITPRESS_STUDIO_PASSPHRASE</code>{" "}
              to manage content and publishing pipelines.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUnlock} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="studio-passphrase">Studio Passphrase</Label>
                <Input
                  id="studio-passphrase"
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="••••••••••••"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={unlocking}>
                {unlocking ? "Unlocking..." : "Unlock Studio"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const repoDisplay =
    storageMode === "github"
      ? `${vault.github.repo} (${vault.github.branch || "main"})`
      : `${vault.github.repo || gitpressConfig.site.defaultRepo} (local)`;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-30 h-14 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="flex h-full items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/studio"
              className="flex items-center gap-2 font-semibold tracking-tight text-sm shrink-0"
            >
              <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-background">
                <GitBranch className="size-4" />
              </span>
              <span>GitPress Studio</span>
            </Link>

            <Badge
              variant="outline"
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground max-w-[380px] truncate"
            >
              <span
                className={`size-1.5 rounded-full ${
                  storageMode === "github" ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              Repo: {repoDisplay}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => void refreshItems()}
              title="Refresh content from Git"
              disabled={loadingItems}
            >
              <RefreshCw className={`size-3.5 ${loadingItems ? "animate-spin" : ""}`} />
            </Button>

            <Link href="/" className="hidden md:inline-flex">
              <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
                Public Site
                <ExternalLink className="size-3" />
              </Button>
            </Link>

            {authState.required && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void lockStudio()}
                className="text-xs gap-1"
              >
                <Lock className="size-3" />
                Lock
              </Button>
            )}

            <Button
              size="sm"
              onClick={() => setNewPostOpen(true)}
              className="gap-1.5"
            >
              <Plus className="size-3.5" />
              New Post
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <aside className="hidden md:flex w-56 shrink-0 flex-col justify-between border-r border-border bg-muted/15 p-3">
          <div className="space-y-1">
            <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Navigation
            </p>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/studio"
                  ? pathname === "/studio"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-foreground text-background shadow-xs"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="rounded-lg border border-border bg-background p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-medium text-foreground">Storage Mode</span>
              <Badge variant="secondary" className="text-[10px] font-mono">
                {storageMode === "github" ? "GitHub API" : "Local FS"}
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              {storageMode === "github"
                ? "Reads and commits Markdown directly via GitHub Contents API."
                : "Editing local content/ files. Add a GitHub PAT in Integrations for cloud commits."}
            </p>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          <nav className="flex md:hidden items-center gap-1 overflow-x-auto border-b border-border px-3 py-2 bg-muted/10">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/studio"
                  ? pathname === "/studio"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                    isActive
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>

      <ReviewSheet />
      <NewPostDialog />
    </div>
  );
}
