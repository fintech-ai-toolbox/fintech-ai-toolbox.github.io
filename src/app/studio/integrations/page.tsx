"use client";

import React, { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  CloudUpload,
  Eye,
  EyeOff,
  FolderGit2,
  KeyRound,
  Loader2,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { AIProviderId } from "@config";
import { DEFAULT_MODELS } from "@/lib/ai-generator";
import {
  extractSyncableGitHubSecrets,
  type IntegrationsVault,
} from "@/lib/vault-crypto";
import { useStudio } from "@/components/studio/studio-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function SecretInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "••••••••••••"}
        className="h-8 pr-8 font-mono text-xs"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide secret" : "Reveal secret"}
        className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export default function IntegrationsVaultPage() {
  const { vault, vaultLoaded, updateVault, resetVault } = useStudio();
  return (
    <IntegrationsVaultForm
      key={vaultLoaded ? "vault-loaded" : "vault-loading"}
      initialVault={vault}
      updateVault={updateVault}
      resetVault={resetVault}
    />
  );
}

function IntegrationsVaultForm({
  initialVault,
  updateVault,
  resetVault,
}: {
  initialVault: IntegrationsVault;
  updateVault: (next: IntegrationsVault) => Promise<void>;
  resetVault: () => void;
}) {
  const [draft, setDraft] = useState<IntegrationsVault>(initialVault);
  const [saving, setSaving] = useState(false);
  const [testingGithub, setTestingGithub] = useState(false);
  const [githubStatus, setGithubStatus] = useState<"idle" | "connected" | "error">("idle");
  const [testingAI, setTestingAI] = useState(false);
  const [aiStatus, setAiStatus] = useState<"idle" | "connected" | "error">("idle");
  const [syncingSecrets, setSyncingSecrets] = useState(false);

  async function handleSaveVault() {
    setSaving(true);
    try {
      await updateVault(draft);
      toast.success("Integrations encrypted (AES-GCM) & saved to browser vault");
    } finally {
      setSaving(false);
    }
  }

  async function handleTestGitHub() {
    setTestingGithub(true);
    try {
      const res = await fetch("/api/github/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft.github),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        fullName?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setGithubStatus("error");
        toast.error(data.error ?? "GitHub connection failed");
      } else {
        setGithubStatus("connected");
        toast.success(`Connected to ${data.fullName}`);
      }
    } finally {
      setTestingGithub(false);
    }
  }

  async function handleTestAI() {
    setTestingAI(true);
    try {
      const res = await fetch("/api/ai/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft.ai),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setAiStatus("error");
        toast.error(data.message ?? "AI provider test failed");
      } else {
        setAiStatus("connected");
        toast.success(data.message ?? "AI provider connected");
      }
    } finally {
      setTestingAI(false);
    }
  }

  async function handleSyncGitHubSecrets() {
    const secrets = extractSyncableGitHubSecrets(draft);
    const count = Object.keys(secrets).length;
    if (!draft.github.repo.trim() || !draft.github.token.trim()) {
      toast.error("Configure your GitHub repo and PAT (with Secrets: Write) first");
      return;
    }
    if (count === 0) {
      toast.error("Fill in at least one social publishing token to sync");
      return;
    }

    setSyncingSecrets(true);
    try {
      const res = await fetch("/api/github/secrets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repo: draft.github.repo,
          branch: draft.github.branch,
          token: draft.github.token,
          secrets,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        syncedCount?: number;
        synced?: string[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Failed to sync secrets");
      }
      toast.success(
        `Encrypted & synced ${data.syncedCount} secret(s) to GitHub Actions: ${data.synced?.join(", ")}`
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Secret sync failed");
    } finally {
      setSyncingSecrets(false);
    }
  }

  const syncableCount = Object.keys(extractSyncableGitHubSecrets(draft)).length;
  const aiConfigured =
    draft.ai.provider === "ollama"
      ? Boolean(draft.ai.ollamaBaseUrl.trim())
      : Boolean(draft.ai.apiKey.trim());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Integrations &amp; Token Vault
          </h1>
          <p className="text-xs text-muted-foreground">
            Tokens are encrypted with Web Crypto AES-GCM in browser <code className="font-mono">localStorage</code> and synced to GitHub Actions Secrets via <code className="font-mono">libsodium</code> sealed boxes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger
              render={
                <Button variant="outline" size="sm" className="gap-1.5 text-xs" />
              }
            >
              <BookOpen className="size-3.5" />
              Keys &amp; Setup Guide
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-full sm:max-w-xl overflow-y-auto p-5 space-y-4"
            >
              <SheetHeader className="p-0">
                <SheetTitle className="text-base">
                  Integrations &amp; API Keys Setup Guide
                </SheetTitle>
                <SheetDescription className="text-xs">
                  Full markdown reference also lives in{" "}
                  <code className="font-mono">docs/INTEGRATIONS_GUIDE.md</code>.
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-4 text-xs leading-relaxed text-muted-foreground">
                <div className="space-y-1">
                  <p className="font-semibold text-foreground">
                    1. Fork First (Apache 2.0 Workflow)
                  </p>
                  <p>
                    Fork or clone <code className="font-mono">gitpress-studio</code> under your own project name (e.g.{" "}
                    <code className="font-mono">your-user/my-engineering-lab</code>), update{" "}
                    <code className="font-mono">gitpress.config.ts</code>, and point this vault to your fork — not the upstream repo.
                  </p>
                </div>

                <Separator />

                <div className="space-y-1">
                  <p className="font-semibold text-foreground">
                    2. GitHub Fine-Grained Personal Access Token
                  </p>
                  <p>
                    GitHub Settings → Developer settings → Personal access tokens → Fine-grained tokens → Select <strong>Only select repositories</strong> (your fork) → Grant{" "}
                    <code className="font-mono">Contents: Read and write</code> and{" "}
                    <code className="font-mono">Secrets: Read and write</code>.
                  </p>
                </div>

                <Separator />

                <div className="space-y-1">
                  <p className="font-semibold text-foreground">3. AI Providers</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li><strong>Gemini:</strong> Google AI Studio → Get API key (<code className="font-mono">gemini-2.5-flash</code>).</li>
                    <li><strong>OpenAI:</strong> platform.openai.com → API keys (<code className="font-mono">gpt-4o-mini</code>).</li>
                    <li><strong>Anthropic:</strong> console.anthropic.com → API keys (<code className="font-mono">claude-3-5-sonnet-latest</code>).</li>
                    <li><strong>Ollama Local:</strong> Run <code className="font-mono">ollama serve</code> and use <code className="font-mono">http://localhost:11434</code> (no API key needed).</li>
                  </ul>
                </div>

                <Separator />

                <div className="space-y-1">
                  <p className="font-semibold text-foreground">4. Social Channels</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li><strong>LinkedIn:</strong> Create app at linkedin.com/developers, enable <em>Share on LinkedIn</em> + <em>Sign In with OpenID Connect</em>, request OAuth token with <code className="font-mono">w_member_social</code>, and fetch your <code className="font-mono">sub</code> from <code className="font-mono">GET /v2/userinfo</code> to form <code className="font-mono">urn:li:person:&lt;sub&gt;</code>.</li>
                    <li><strong>X (Twitter):</strong> developer.x.com → App Settings → User authentication (Read &amp; Write) → Generate Consumer API Key/Secret + OAuth 1.0a Access Token/Secret.</li>
                    <li><strong>Bluesky:</strong> Settings → Privacy and Security → App Passwords → Add App Password.</li>
                    <li><strong>Mastodon:</strong> Preferences → Development → New Application (<code className="font-mono">write:statuses</code>).</li>
                    <li><strong>Buttondown:</strong> Settings → API → Copy API Key.</li>
                  </ul>
                </div>

                <Separator />

                <div className="space-y-1">
                  <p className="font-semibold text-foreground">
                    5. Sync to GitHub Actions Secrets
                  </p>
                  <p>
                    Click <strong>Save Encrypted Vault</strong> (AES-GCM in browser), then click{" "}
                    <strong>Sync Tokens to GitHub Secrets</strong> (<code className="font-mono">libsodium</code> sealed box). Test with GitHub Actions → <em>GitPress Auto-Publish</em> → <em>Run workflow (dry_run: true)</em>.
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              resetVault();
              setGithubStatus("idle");
              setAiStatus("idle");
            }}
            className="gap-1.5 text-xs"
          >
            <Trash2 className="size-3.5" />
            Clear Vault
          </Button>
          <Button
            size="sm"
            onClick={() => void handleSaveVault()}
            disabled={saving}
            className="gap-1.5"
          >
            {saving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            Save Encrypted Vault
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. GitHub Repository Connection */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base flex items-center gap-2">
                <FolderGit2 className="size-4" />
                GitHub Repository Connection
              </CardTitle>
              <Badge
                variant={
                  githubStatus === "connected"
                    ? "secondary"
                    : draft.github.token
                      ? "outline"
                      : "destructive"
                }
                className="text-[11px]"
              >
                {githubStatus === "connected"
                  ? "Connected"
                  : draft.github.token
                    ? "Configured"
                    : "Local Mode"}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Required for cloud commits and syncing GitHub Actions Secrets (Fine-Grained PAT with{" "}
              <code className="font-mono">Contents: Read &amp; Write</code> and{" "}
              <code className="font-mono">Secrets: Write</code>).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="gh-repo" className="text-xs">
                  Repository (owner/name)
                </Label>
                <Input
                  id="gh-repo"
                  value={draft.github.repo}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      github: { ...draft.github, repo: e.target.value },
                    })
                  }
                  placeholder="jonatasemidio/gitpress-studio"
                  className="h-8 font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gh-branch" className="text-xs">
                  Branch
                </Label>
                <Input
                  id="gh-branch"
                  value={draft.github.branch}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      github: { ...draft.github, branch: e.target.value },
                    })
                  }
                  placeholder="main"
                  className="h-8 font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gh-pat" className="text-xs">
                Fine-Grained Personal Access Token
              </Label>
              <SecretInput
                id="gh-pat"
                value={draft.github.token}
                onChange={(val) =>
                  setDraft({
                    ...draft,
                    github: { ...draft.github, token: val },
                  })
                }
                placeholder="github_pat_••••••••"
              />
            </div>
          </CardContent>
          <CardFooter className="justify-between border-t border-border/60 pt-3">
            <span className="text-[11px] text-muted-foreground">
              Never stored on server disk
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleTestGitHub()}
              disabled={testingGithub}
              className="gap-1.5"
            >
              {testingGithub ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              Test Connection
            </Button>
          </CardFooter>
        </Card>

        {/* 2. AI Account Provider */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="size-4" />
                AI Account Provider
              </CardTitle>
              <Badge
                variant={
                  aiStatus === "connected"
                    ? "secondary"
                    : aiConfigured
                      ? "outline"
                      : "destructive"
                }
                className="text-[11px]"
              >
                {aiStatus === "connected"
                  ? "Connected"
                  : aiConfigured
                    ? "Ready"
                    : "Missing"}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Powers multi-format generation across Blog, LinkedIn, X Threads, and Newsletters.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Provider</Label>
                <Select
                  value={draft.ai.provider}
                  onValueChange={(val) => {
                    if (!val) return;
                    const provider = val as AIProviderId;
                    setDraft({
                      ...draft,
                      ai: {
                        ...draft.ai,
                        provider,
                        model: DEFAULT_MODELS[provider],
                      },
                    });
                    setAiStatus("idle");
                  }}
                >
                  <SelectTrigger className="w-full h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gemini">Google Gemini</SelectItem>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="anthropic">Anthropic Claude</SelectItem>
                    <SelectItem value="ollama">Ollama Local</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ai-model" className="text-xs">
                  Model
                </Label>
                <Input
                  id="ai-model"
                  value={draft.ai.model}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      ai: { ...draft.ai, model: e.target.value },
                    })
                  }
                  className="h-8 font-mono text-xs"
                />
              </div>
            </div>

            {draft.ai.provider === "ollama" ? (
              <div className="space-y-1.5">
                <Label htmlFor="ollama-url" className="text-xs">
                  Ollama Local Endpoint
                </Label>
                <Input
                  id="ollama-url"
                  value={draft.ai.ollamaBaseUrl}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      ai: { ...draft.ai, ollamaBaseUrl: e.target.value },
                    })
                  }
                  placeholder="http://localhost:11434"
                  className="h-8 font-mono text-xs"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="ai-key" className="text-xs">
                  API Key
                </Label>
                <SecretInput
                  id="ai-key"
                  value={draft.ai.apiKey}
                  onChange={(val) =>
                    setDraft({
                      ...draft,
                      ai: { ...draft.ai, apiKey: val },
                    })
                  }
                />
              </div>
            )}
          </CardContent>
          <CardFooter className="justify-between border-t border-border/60 pt-3">
            <span className="text-[11px] text-muted-foreground">
              Stored encrypted locally
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleTestAI()}
              disabled={testingAI}
              className="gap-1.5"
            >
              {testingAI ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              Test Connection
            </Button>
          </CardFooter>
        </Card>

        {/* 3. Social & Distribution Channels: LinkedIn + X */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <KeyRound className="size-4" />
              LinkedIn &amp; X (Twitter)
            </CardTitle>
            <CardDescription className="text-xs">
              Credentials used by <code className="font-mono">scripts/publishers/linkedin.mjs</code> and{" "}
              <code className="font-mono">twitter.mjs</code> during scheduled publishing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-foreground">LinkedIn</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <Label htmlFor="li-client" className="text-[11px]">
                    Client ID
                  </Label>
                  <Input
                    id="li-client"
                    value={draft.social.linkedin.clientId}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        social: {
                          ...draft.social,
                          linkedin: {
                            ...draft.social.linkedin,
                            clientId: e.target.value,
                          },
                        },
                      })
                    }
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="li-urn" className="text-[11px]">
                    Author URN
                  </Label>
                  <Input
                    id="li-urn"
                    value={draft.social.linkedin.authorUrn}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        social: {
                          ...draft.social,
                          linkedin: {
                            ...draft.social.linkedin,
                            authorUrn: e.target.value,
                          },
                        },
                      })
                    }
                    placeholder="urn:li:person:..."
                    className="h-8 font-mono text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="li-token" className="text-[11px]">
                  Access Token
                </Label>
                <SecretInput
                  id="li-token"
                  value={draft.social.linkedin.accessToken}
                  onChange={(val) =>
                    setDraft({
                      ...draft,
                      social: {
                        ...draft.social,
                        linkedin: { ...draft.social.linkedin, accessToken: val },
                      },
                    })
                  }
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-foreground">X (Twitter)</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <Label htmlFor="x-key" className="text-[11px]">
                    API Key
                  </Label>
                  <SecretInput
                    id="x-key"
                    value={draft.social.twitter.apiKey}
                    onChange={(val) =>
                      setDraft({
                        ...draft,
                        social: {
                          ...draft.social,
                          twitter: { ...draft.social.twitter, apiKey: val },
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="x-secret" className="text-[11px]">
                    API Secret
                  </Label>
                  <SecretInput
                    id="x-secret"
                    value={draft.social.twitter.apiSecret}
                    onChange={(val) =>
                      setDraft({
                        ...draft,
                        social: {
                          ...draft.social,
                          twitter: { ...draft.social.twitter, apiSecret: val },
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="x-token" className="text-[11px]">
                    Access Token
                  </Label>
                  <SecretInput
                    id="x-token"
                    value={draft.social.twitter.accessToken}
                    onChange={(val) =>
                      setDraft({
                        ...draft,
                        social: {
                          ...draft.social,
                          twitter: { ...draft.social.twitter, accessToken: val },
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="x-token-secret" className="text-[11px]">
                    Access Secret
                  </Label>
                  <SecretInput
                    id="x-token-secret"
                    value={draft.social.twitter.accessSecret}
                    onChange={(val) =>
                      setDraft({
                        ...draft,
                        social: {
                          ...draft.social,
                          twitter: { ...draft.social.twitter, accessSecret: val },
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 4. Bluesky / Mastodon / Buttondown + One-Click Secret Sync */}
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="size-4" />
              Bluesky, Mastodon &amp; Newsletter
            </CardTitle>
            <CardDescription className="text-xs">
              Additional open-web &amp; email distribution channels synced straight to GitHub Actions Secrets.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="bsky-handle" className="text-[11px]">
                  Bluesky Handle
                </Label>
                <Input
                  id="bsky-handle"
                  value={draft.social.bluesky.handle}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      social: {
                        ...draft.social,
                        bluesky: { ...draft.social.bluesky, handle: e.target.value },
                      },
                    })
                  }
                  placeholder="you.bsky.social"
                  className="h-8 font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="bsky-pass" className="text-[11px]">
                  Bluesky App Password
                </Label>
                <SecretInput
                  id="bsky-pass"
                  value={draft.social.bluesky.appPassword}
                  onChange={(val) =>
                    setDraft({
                      ...draft,
                      social: {
                        ...draft.social,
                        bluesky: { ...draft.social.bluesky, appPassword: val },
                      },
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="masto-url" className="text-[11px]">
                  Mastodon Instance
                </Label>
                <Input
                  id="masto-url"
                  value={draft.social.mastodon.instanceUrl}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      social: {
                        ...draft.social,
                        mastodon: {
                          ...draft.social.mastodon,
                          instanceUrl: e.target.value,
                        },
                      },
                    })
                  }
                  placeholder="https://mastodon.social"
                  className="h-8 font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="masto-token" className="text-[11px]">
                  Mastodon Access Token
                </Label>
                <SecretInput
                  id="masto-token"
                  value={draft.social.mastodon.accessToken}
                  onChange={(val) =>
                    setDraft({
                      ...draft,
                      social: {
                        ...draft.social,
                        mastodon: { ...draft.social.mastodon, accessToken: val },
                      },
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="buttondown-key" className="text-[11px]">
                Buttondown Newsletter API Key
              </Label>
              <SecretInput
                id="buttondown-key"
                value={draft.social.buttondown.apiKey}
                onChange={(val) =>
                  setDraft({
                    ...draft,
                    social: {
                      ...draft.social,
                      buttondown: { apiKey: val },
                    },
                  })
                }
              />
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">
                  One-Click GitHub Actions Secret Sync
                </span>
                <Badge variant="secondary" className="font-mono text-[10px]">
                  {syncableCount} secret{syncableCount === 1 ? "" : "s"} ready
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Encrypts your social tokens using your repo&apos;s NaCl public key (<code className="font-mono">libsodium</code>) and uploads them directly to GitHub Actions Secrets so scheduled publishing runs even when your laptop is closed.
              </p>
              <Button
                type="button"
                onClick={() => void handleSyncGitHubSecrets()}
                disabled={syncingSecrets}
                className="w-full gap-2 mt-1"
              >
                {syncingSecrets ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CloudUpload className="size-4" />
                )}
                Sync Tokens to GitHub Secrets
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
