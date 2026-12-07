"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import type { ContentFrontmatter, ContentItem } from "@/lib/content-model";
import type {
  ExperimentFrontmatter,
  ExperimentItem,
} from "@/lib/experiments-model";
import {
  clearVaultFromLocalStorage,
  DEFAULT_VAULT,
  type IntegrationsVault,
  loadVaultFromLocalStorage,
  saveVaultToLocalStorage,
} from "@/lib/vault-crypto";

interface StudioContextValue {
  vault: IntegrationsVault;
  vaultLoaded: boolean;
  updateVault: (next: IntegrationsVault) => Promise<void>;
  resetVault: () => void;
  storageMode: "local" | "github";
  items: ContentItem[];
  experiments: ExperimentItem[];
  loadingItems: boolean;
  refreshItems: (overrideVault?: IntegrationsVault) => Promise<void>;
  saveItem: (payload: {
    path?: string;
    sha?: string;
    commitMessage?: string;
    frontmatter: ContentFrontmatter;
    body: string;
  }) => Promise<ContentItem | null>;
  deleteItem: (item: ContentItem) => Promise<boolean>;
  saveExperiment: (payload: {
    path?: string;
    sha?: string;
    commitMessage?: string;
    frontmatter: ExperimentFrontmatter;
    body: string;
  }) => Promise<ExperimentItem | null>;
  deleteExperiment: (experiment: ExperimentItem) => Promise<boolean>;
  selectedItem: ContentItem | null;
  setSelectedItem: (item: ContentItem | null) => void;
  newPostOpen: boolean;
  setNewPostOpen: (open: boolean) => void;
  authState: { checking: boolean; required: boolean; authenticated: boolean };
  unlockStudio: (passphrase: string) => Promise<boolean>;
  lockStudio: () => Promise<void>;
}

const StudioContext = createContext<StudioContextValue | null>(null);

function buildGitHubHeaders(vault: IntegrationsVault): Record<string, string> {
  const headers: Record<string, string> = {};
  if (vault.github.token.trim() && vault.github.repo.trim()) {
    headers["x-gitpress-github-token"] = vault.github.token.trim();
    headers["x-gitpress-github-repo"] = vault.github.repo.trim();
    headers["x-gitpress-github-branch"] = vault.github.branch.trim() || "main";
  }
  return headers;
}

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [vault, setVault] = useState<IntegrationsVault>(DEFAULT_VAULT);
  const [vaultLoaded, setVaultLoaded] = useState(false);
  const [storageMode, setStorageMode] = useState<"local" | "github">("local");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [experiments, setExperiments] = useState<ExperimentItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [authState, setAuthState] = useState({
    checking: true,
    required: false,
    authenticated: true,
  });

  const refreshItems = useCallback(
    async (overrideVault?: IntegrationsVault) => {
      const activeVault = overrideVault ?? vault;
      setLoadingItems(true);
      try {
        const headers = buildGitHubHeaders(activeVault);
        const [contentRes, expRes] = await Promise.all([
          fetch("/api/content", { headers, cache: "no-store" }),
          fetch("/api/experiments", { headers, cache: "no-store" }),
        ]);

        if (contentRes.status === 401 || expRes.status === 401) {
          setAuthState((prev) => ({ ...prev, required: true, authenticated: false }));
          return;
        }

        const contentData = (await contentRes.json()) as {
          mode?: "local" | "github";
          items?: ContentItem[];
          error?: string;
        };
        if (!contentRes.ok) {
          throw new Error(contentData.error ?? "Failed to fetch content");
        }
        setStorageMode(contentData.mode ?? "local");
        setItems(contentData.items ?? []);

        if (expRes.ok) {
          const expData = (await expRes.json()) as {
            experiments?: ExperimentItem[];
          };
          setExperiments(expData.experiments ?? []);
        }
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Failed to load content");
      } finally {
        setLoadingItems(false);
      }
    },
    [vault]
  );

  useEffect(() => {
    let active = true;
    async function boot() {
      const loadedVault = await loadVaultFromLocalStorage();
      if (!active) return;
      setVault(loadedVault);
      setVaultLoaded(true);

      try {
        const sessionRes = await fetch("/api/auth/session", { cache: "no-store" });
        const session = (await sessionRes.json()) as {
          required: boolean;
          authenticated: boolean;
        };
        if (!active) return;
        setAuthState({
          checking: false,
          required: session.required,
          authenticated: session.authenticated,
        });
        if (session.authenticated) {
          await refreshItems(loadedVault);
        } else {
          setLoadingItems(false);
        }
      } catch {
        if (!active) return;
        setAuthState({ checking: false, required: false, authenticated: true });
        await refreshItems(loadedVault);
      }
    }
    void boot();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateVault = useCallback(
    async (next: IntegrationsVault) => {
      setVault(next);
      await saveVaultToLocalStorage(next);
      await refreshItems(next);
    },
    [refreshItems]
  );

  const resetVault = useCallback(() => {
    clearVaultFromLocalStorage();
    setVault(DEFAULT_VAULT);
    void refreshItems(DEFAULT_VAULT);
    toast.success("Encrypted browser vault cleared");
  }, [refreshItems]);

  const saveItem = useCallback(
    async (payload: {
      path?: string;
      sha?: string;
      commitMessage?: string;
      frontmatter: ContentFrontmatter;
      body: string;
    }): Promise<ContentItem | null> => {
      try {
        const res = await fetch("/api/content", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...buildGitHubHeaders(vault),
          },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          mode?: "local" | "github";
          item?: ContentItem;
          error?: string;
        };
        if (!res.ok || !data.item) {
          throw new Error(data.error ?? "Failed to save content file");
        }
        await refreshItems(vault);
        return data.item;
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Save failed");
        return null;
      }
    },
    [vault, refreshItems]
  );

  const deleteItem = useCallback(
    async (item: ContentItem): Promise<boolean> => {
      try {
        const res = await fetch("/api/content", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...buildGitHubHeaders(vault),
          },
          body: JSON.stringify({ path: item.path, sha: item.sha }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok) {
          throw new Error(data.error ?? "Failed to delete file");
        }
        if (selectedItem?.path === item.path) {
          setSelectedItem(null);
        }
        await refreshItems(vault);
        toast.success(`Deleted ${item.frontmatter.title}`);
        return true;
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Delete failed");
        return false;
      }
    },
    [vault, refreshItems, selectedItem]
  );

  const saveExperiment = useCallback(
    async (payload: {
      path?: string;
      sha?: string;
      commitMessage?: string;
      frontmatter: ExperimentFrontmatter;
      body: string;
    }): Promise<ExperimentItem | null> => {
      try {
        const res = await fetch("/api/experiments", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...buildGitHubHeaders(vault),
          },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          experiment?: ExperimentItem;
          error?: string;
        };
        if (!res.ok || !data.experiment) {
          throw new Error(data.error ?? "Failed to save experiment");
        }
        await refreshItems(vault);
        return data.experiment;
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Save experiment failed");
        return null;
      }
    },
    [vault, refreshItems]
  );

  const deleteExperiment = useCallback(
    async (experiment: ExperimentItem): Promise<boolean> => {
      try {
        const res = await fetch("/api/experiments", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...buildGitHubHeaders(vault),
          },
          body: JSON.stringify({ path: experiment.path, sha: experiment.sha }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok) {
          throw new Error(data.error ?? "Failed to delete experiment");
        }
        await refreshItems(vault);
        toast.success(`Deleted experiment ${experiment.frontmatter.title}`);
        return true;
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Delete experiment failed");
        return false;
      }
    },
    [vault, refreshItems]
  );

  const unlockStudio = useCallback(
    async (passphrase: string): Promise<boolean> => {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passphrase }),
      });
      if (!res.ok) return false;
      setAuthState({ checking: false, required: true, authenticated: true });
      await refreshItems(vault);
      return true;
    },
    [refreshItems, vault]
  );

  const lockStudio = useCallback(async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setAuthState({ checking: false, required: true, authenticated: false });
  }, []);

  return (
    <StudioContext.Provider
      value={{
        vault,
        vaultLoaded,
        updateVault,
        resetVault,
        storageMode,
        items,
        experiments,
        loadingItems,
        refreshItems,
        saveItem,
        deleteItem,
        saveExperiment,
        deleteExperiment,
        selectedItem,
        setSelectedItem,
        newPostOpen,
        setNewPostOpen,
        authState,
        unlockStudio,
        lockStudio,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used inside StudioProvider");
  return ctx;
}
