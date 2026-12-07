import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, PenSquare } from "lucide-react";
import gitpressConfig from "@config";
import { Button } from "@/components/ui/button";

const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight text-foreground"
          >
            <Image
              src="/org-logo.png"
              alt={gitpressConfig.site.name}
              width={28}
              height={28}
              className="size-7 rounded-md"
            />
            <span>{gitpressConfig.site.name}</span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/#writing"
              className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Writing
            </Link>
            <Link
              href="/#projects"
              className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Projects
            </Link>
            {gitpressConfig.site.socialLinks.github && (
              <a
                href={gitpressConfig.site.socialLinks.github}
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                GitHub
                <ArrowUpRight className="size-3.5" />
              </a>
            )}
            {!isStaticExport && (
              <Link href="/studio">
                <Button size="sm" variant="outline" className="gap-1.5 ml-1">
                  <PenSquare className="size-3.5" />
                  Studio
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/80 py-8">
        <div className="mx-auto flex max-w-4xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 text-xs text-muted-foreground">
          <p>
            {gitpressConfig.site.author} · Powered by{" "}
            <span className="font-medium text-foreground">GitPress Studio</span>{" "}
            (Git as the Database)
          </p>
          <div className="flex items-center gap-4">
            {isStaticExport ? (
              gitpressConfig.site.socialLinks.github && (
                <a
                  href={gitpressConfig.site.socialLinks.github}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-foreground transition-colors"
                >
                  GitHub Organization
                </a>
              )
            ) : (
              <>
                <Link href="/studio" className="hover:text-foreground transition-colors">
                  Open Admin Studio
                </Link>
                <Link
                  href="/studio/integrations"
                  className="hover:text-foreground transition-colors"
                >
                  Integrations Vault
                </Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
