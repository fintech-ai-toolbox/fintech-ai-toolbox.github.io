import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, FolderGit2 } from "lucide-react";
import { getLocalBlogPostBySlug, listPublicBlogPosts } from "@/lib/local-fs";
import { computePlatformMetrics } from "@/lib/content-model";
import { MarkdownPreview } from "@/components/markdown-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export async function generateStaticParams() {
  const posts = await listPublicBlogPosts();
  return posts.map((post) => ({ slug: post.frontmatter.slug }));
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getLocalBlogPostBySlug(slug);
  if (!post) notFound();

  const metrics = computePlatformMetrics("blog", post.body);
  const formattedDate = post.frontmatter.publish_date
    ? new Date(post.frontmatter.publish_date).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Draft";

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-1.5 -ml-2">
            <ArrowLeft className="size-3.5" />
            Back to Portfolio
          </Button>
        </Link>
      </div>

      <header className="space-y-4 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground font-mono">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="size-3.5" />
            {formattedDate}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {metrics.readingTimeMin} min read
          </span>
          {post.frontmatter.source_project && (
            <span className="inline-flex items-center gap-1.5">
              <FolderGit2 className="size-3.5" />
              {post.frontmatter.source_project}
            </span>
          )}
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {post.frontmatter.title}
        </h1>

        {post.frontmatter.summary && (
          <p className="text-base text-muted-foreground leading-relaxed">
            {post.frontmatter.summary}
          </p>
        )}

        {post.frontmatter.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.frontmatter.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-mono text-xs">
                #{tag}
              </Badge>
            ))}
          </div>
        )}
      </header>

      <MarkdownPreview
        content={post.body.replace(/^#\s+.+\n+/, (match) =>
          match.replace(/^#\s+/, "").trim().toLowerCase() ===
          post.frontmatter.title.trim().toLowerCase()
            ? ""
            : match
        )}
      />
    </article>
  );
}
