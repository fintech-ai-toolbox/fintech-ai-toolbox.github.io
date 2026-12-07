"use client";

import React, { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import type { ContentFormat } from "@config";
import { CONTENT_FORMATS, slugify } from "@/lib/content-model";
import { useStudio } from "./studio-context";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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

export function NewPostDialog() {
  const { newPostOpen, setNewPostOpen, saveItem, setSelectedItem } = useStudio();
  const [title, setTitle] = useState("");
  const [format, setFormat] = useState<ContentFormat>("blog");
  const [sourceProject, setSourceProject] = useState("");
  const [tags, setTags] = useState("");
  const [body, setBody] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }

    setCreating(true);
    try {
      const slug = slugify(title);
      const created = await saveItem({
        frontmatter: {
          title: title.trim(),
          slug,
          format,
          status: "draft",
          publish_date: "",
          source_project: sourceProject.trim(),
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        },
        body:
          body.trim() ||
          (format === "x-twitter"
            ? `1/ ${title.trim()}\n---\n2/ Add your next thread point here.`
            : `# ${title.trim()}\n\nStart writing your draft here...`),
      });

      if (created) {
        toast.success(`Created ${created.path}`);
        setTitle("");
        setSourceProject("");
        setTags("");
        setBody("");
        setNewPostOpen(false);
        setSelectedItem(created);
      }
    } finally {
      setCreating(false);
    }
  }

  return (
    <Dialog open={newPostOpen} onOpenChange={setNewPostOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Content Draft</DialogTitle>
          <DialogDescription>
            Creates a new Markdown file with YAML frontmatter in{" "}
            <code className="font-mono text-xs">content/{format}/</code>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="new-post-title">Title</Label>
            <Input
              id="new-post-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Zero-Copy Parsing in Rust"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Format</Label>
              <Select
                value={format}
                onValueChange={(val) => {
                  if (val) setFormat(val as ContentFormat);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONTENT_FORMATS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f === "x-twitter"
                        ? "X Thread (x-twitter/)"
                        : `${f.charAt(0).toUpperCase() + f.slice(1)} (${f}/)`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new-post-project">Source Project</Label>
              <Input
                id="new-post-project"
                value={sourceProject}
                onChange={(e) => setSourceProject(e.target.value)}
                placeholder="GitPress Studio"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-post-tags">Tags</Label>
            <Input
              id="new-post-tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="rust, architecture, devtools"
              className="font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-post-body">Initial Content (optional)</Label>
            <Textarea
              id="new-post-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              placeholder="Write your initial notes or leave blank for a clean starter..."
              className="font-mono text-xs"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setNewPostOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={creating} className="gap-1.5">
              {creating ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Plus className="size-3.5" />
              )}
              Create Draft
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
