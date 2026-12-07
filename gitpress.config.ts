export type ContentFormat = "blog" | "linkedin" | "x-twitter" | "newsletter";

export type PublicationId =
  | "financial-engineering"
  | "ai-engineering"
  | "java-production-engineering"
  | "engineering-optimization"
  | "developer-tools-integration";

export type SocialChannelId =
  | "linkedin"
  | "x-twitter"
  | "bluesky"
  | "mastodon"
  | "buttondown";

export type AIProviderId = "gemini" | "openai" | "anthropic" | "ollama";

export interface FormatConfig {
  id: ContentFormat;
  label: string;
  folder: string;
  maxChars?: number;
  threadDelimiter?: string;
  defaultTone: string;
}

export interface PublicationConfig {
  id: PublicationId;
  name: string;
  focus: string;
  description: string;
  accent: string;
}

export interface GitPressConfig {
  site: {
    name: string;
    tagline: string;
    author: string;
    authorRole: string;
    bio: string;
    githubUsername: string;
    defaultRepo: string;
    defaultBranch: string;
    socialLinks: {
      github?: string;
      linkedin?: string;
      twitter?: string;
      bluesky?: string;
    };
  };
  contentRoot: string;
  experimentsFolder: string;
  publications: Record<PublicationId, PublicationConfig>;
  formats: Record<ContentFormat, FormatConfig>;
  activeChannels: SocialChannelId[];
  defaultAIProvider: AIProviderId;
  promptTones: Record<ContentFormat, string>;
  projects: Array<{
    name: string;
    description: string;
    repoUrl: string;
    tags: string[];
    status: "Active" | "Open Source" | "Experiment";
  }>;
}

/**
 * Upstream Open-Source Default Configuration (Apache 2.0).
 * Fork this repository under your own project name (e.g. `my-engineering-lab`)
 * and customize `site`, `publications`, `projects`, and `content/` with your own work.
 */
export const gitpressConfig: GitPressConfig = {
  site: {
    name: "GitPress Studio",
    tagline: "Learn. Build. Document. Publish. Earn. — Git-native Learning & Content Platform.",
    author: "Your Name",
    authorRole: "Software Engineer & Technical Writer",
    bio: "Open-source GitPress Studio starter. Fork this repository under your own project name, edit gitpress.config.ts, replace the sample content/, and connect your tokens in /studio/integrations.",
    githubUsername: "your-github-username",
    defaultRepo: "your-github-username/your-content-repo",
    defaultBranch: "main",
    socialLinks: {
      github: "https://github.com/jonatasemidio/gitpress-studio",
    },
  },
  contentRoot: "content",
  experimentsFolder: "experiments",
  publications: {
    "financial-engineering": {
      id: "financial-engineering",
      name: "Financial Engineering",
      focus: "Fintech, payments, ledgers, reconciliation",
      description: "Idempotency, double-entry ledgers, settlement rails, and financial data integrity.",
      accent: "emerald",
    },
    "ai-engineering": {
      id: "ai-engineering",
      name: "AI Engineering",
      focus: "LLMs, agents, RAG, HITL",
      description: "Production agent architectures, evaluation loops, and domain-grounded AI systems.",
      accent: "violet",
    },
    "java-production-engineering": {
      id: "java-production-engineering",
      name: "Java Production Engineering",
      focus: "Java, Quarkus, Kafka, JVM",
      description: "Low-latency JVM tuning, event-driven backends, and resilient production architecture.",
      accent: "amber",
    },
    "engineering-optimization": {
      id: "engineering-optimization",
      name: "Engineering & Optimization",
      focus: "Benchmarks, quality, deterministic remediation",
      description: "Static analysis, performance profiling, reproducible benchmarks, and code quality.",
      accent: "blue",
    },
    "developer-tools-integration": {
      id: "developer-tools-integration",
      name: "Developer Tools & Integration",
      focus: "Data pipelines, connectors, databases, APIs",
      description: "Hands-on integration labs with modern developer infrastructure and open-source tools.",
      accent: "sky",
    },
  },
  formats: {
    blog: {
      id: "blog",
      label: "Blog",
      folder: "blog",
      defaultTone: "deep technical breakdown with reproducible code blocks and architecture takeaways",
    },
    linkedin: {
      id: "linkedin",
      label: "LinkedIn",
      folder: "linkedin",
      maxChars: 3000,
      defaultTone: "hook-driven engineering storytelling with bulleted learnings and a clear call-to-action",
    },
    "x-twitter": {
      id: "x-twitter",
      label: "X Thread",
      folder: "x-twitter",
      maxChars: 280,
      threadDelimiter: "---",
      defaultTone: "concise, punchy engineering thread split with --- delimiters, each tweet <= 280 chars",
    },
    newsletter: {
      id: "newsletter",
      label: "Newsletter",
      folder: "newsletter",
      defaultTone: "warm developer digest with a personal intro, key insights, and curated links",
    },
  },
  activeChannels: ["linkedin", "x-twitter", "bluesky", "mastodon", "buttondown"],
  defaultAIProvider: "gemini",
  promptTones: {
    blog: "Authoritative, practical, architecture-first with reproducible code examples and trade-off analysis.",
    linkedin: "Strong opening hook, scannable short paragraphs, 3-5 bulleted engineering lessons, conversational closing question.",
    "x-twitter": "High-signal technical thread. First tweet hooks with the problem/metric, middle tweets unpack architecture, last tweet links to the repo. Separate tweets with --- on its own line.",
    newsletter: "Direct-to-inbox engineering essay with a clear subject-ready intro, structured sections, and one concrete takeaway.",
  },
  projects: [
    {
      name: "Sample: Financial Data Integration Lab",
      description: "Starter lab example demonstrating how to tie a market problem, reproducible repo, and monetization opportunities together.",
      repoUrl: "https://github.com/jonatasemidio/gitpress-studio",
      tags: ["Data Integration", "Docker", "Fintech"],
      status: "Experiment",
    },
    {
      name: "GitPress Studio (Upstream)",
      description: "Apache 2.0 open-source Git-native Learning & Content Business Platform with encrypted GitHub Actions Secret sync.",
      repoUrl: "https://github.com/jonatasemidio/gitpress-studio",
      tags: ["Next.js", "shadcn/ui", "Apache-2.0"],
      status: "Open Source",
    },
  ],
};

export default gitpressConfig;
