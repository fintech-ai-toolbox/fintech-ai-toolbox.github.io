import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calendar, FileText, Layers, Terminal } from "lucide-react";
import gitpressConfig, { type PublicationId } from "@config";
import { listPublicBlogPosts } from "@/lib/local-fs";
import { computePlatformMetrics } from "@/lib/content-model";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

function formatShortDate(iso?: string): string {
  if (!iso) return "Unscheduled";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function PublicPortfolioPage() {
  const posts = await listPublicBlogPosts();
  const publications = Object.values(gitpressConfig.publications);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-16">
      <section className="space-y-5">
        <Badge variant="secondary" className="font-mono text-xs gap-1.5">
          <Terminal className="size-3" />
          Learn. Build. Document. Publish. · Code: Apache 2.0 · Content: CC BY 4.0
        </Badge>
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            {gitpressConfig.site.author}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            {gitpressConfig.site.bio}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {isStaticExport ? (
            <>
              <Link href="/#writing">
                <Button className="gap-1.5">
                  Read Engineering Writing
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
              <Link href="/#projects">
                <Button variant="outline">Projects &amp; Labs</Button>
              </Link>
              {gitpressConfig.site.socialLinks.github && (
                <a
                  href={gitpressConfig.site.socialLinks.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="ghost" className="gap-1.5">
                    GitHub Organization
                    <ArrowUpRight className="size-4" />
                  </Button>
                </a>
              )}
            </>
          ) : (
            <>
              <Link href="/studio">
                <Button className="gap-1.5">
                  Open Content Studio
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
              <Link href="/studio/experiments">
                <Button variant="outline">Experiments &amp; Labs</Button>
              </Link>
              <Link href="/studio/integrations">
                <Button variant="ghost">Setup &amp; Keys</Button>
              </Link>
            </>
          )}
        </div>
      </section>

      <section id="publications" className="space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              Thematic Publications
            </h2>
            <p className="text-sm text-muted-foreground">
              Organized by domain track in{" "}
              <code className="font-mono text-xs">gitpress.config.ts</code>.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {publications.map((pub) => (
            <Card key={pub.id} className="bg-muted/15">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{pub.name}</CardTitle>
                <CardDescription className="text-xs font-mono">
                  {pub.focus}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-muted-foreground leading-relaxed">
                {pub.description}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="writing" className="space-y-5">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Engineering Writing
            </h2>
            <p className="text-sm text-muted-foreground">
              Backed directly by Markdown &amp; YAML frontmatter in{" "}
              <code className="font-mono text-xs">content/blog/</code>.
            </p>
          </div>
          <Badge variant="outline" className="font-mono">
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </Badge>
        </div>

        {posts.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No published blog posts yet. Open{" "}
              <Link href="/studio" className="underline">
                GitPress Studio
              </Link>{" "}
              to publish your first article.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {posts.map((post) => {
              const metrics = computePlatformMetrics("blog", post.body);
              const pub = post.frontmatter.publication
                ? gitpressConfig.publications[
                    post.frontmatter.publication as PublicationId
                  ]
                : null;
              return (
                <Link
                  key={post.path}
                  href={`/blog/${post.frontmatter.slug}`}
                  className="group block"
                >
                  <Card className="transition-colors group-hover:border-foreground/30">
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <Calendar className="size-3.5" />
                          {formatShortDate(post.frontmatter.publish_date)}
                        </span>
                        <div className="flex items-center gap-2">
                          {pub && (
                            <Badge variant="secondary" className="text-[11px]">
                              {pub.name}
                            </Badge>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <FileText className="size-3" />
                            {metrics.readingTimeMin} min read
                          </span>
                        </div>
                      </div>
                      <CardTitle className="text-lg group-hover:underline underline-offset-4">
                        {post.frontmatter.title}
                      </CardTitle>
                      {post.frontmatter.summary && (
                        <CardDescription className="text-sm leading-relaxed">
                          {post.frontmatter.summary}
                        </CardDescription>
                      )}
                    </CardHeader>
                    {post.frontmatter.tags.length > 0 && (
                      <CardContent className="pt-0 flex flex-wrap gap-1.5">
                        {post.frontmatter.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="font-mono text-[11px]"
                          >
                            #{tag}
                          </Badge>
                        ))}
                      </CardContent>
                    )}
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section id="projects" className="space-y-5">
        <div className="border-b border-border pb-3">
          <h2 className="text-xl font-semibold tracking-tight">
            Featured Open-Source Projects &amp; Labs
          </h2>
          <p className="text-sm text-muted-foreground">
            Configured declaratively in{" "}
            <code className="font-mono text-xs">gitpress.config.ts</code>.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {gitpressConfig.projects.map((project) => (
            <Card key={project.name} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary" className="text-[11px]">
                    {project.status}
                  </Badge>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${project.name} on GitHub`}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ArrowUpRight className="size-4" />
                  </a>
                </div>
                <CardTitle className="text-base pt-1">{project.name}</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  {project.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 flex flex-wrap gap-1">
                {project.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="text-[10px] font-mono"
                  >
                    {tag}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
