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

export const gitpressConfig: GitPressConfig = {
  site: {
    name: "Fintech AI Toolbox",
    tagline: "Learn. Build. Document. Publish. Earn. — Practical Financial Engineering, AI Agents, Java Production Systems & Reproducible Labs.",
    author: "Jonatas Emidio",
    authorRole: "Staff Software Engineer — Fintech, Java & AI Engineering",
    bio: "Hands-on engineering lab exploring Financial Engineering, AI Agents, Java production systems, and data integration pipelines — turning real market pains into reproducible open-source proof and technical publications.",
    githubUsername: "jonatasemidio",
    defaultRepo: "fintech-ai-toolbox/fintech-ai-toolbox.github.io",
    defaultBranch: "main",
    socialLinks: {
      github: "https://github.com/fintech-ai-toolbox",
      linkedin: "https://linkedin.com/in/jonatasemidio",
      twitter: "https://x.com/jonatasemidio",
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
      description: "Production financial AI agents, evaluation loops, and domain-grounded workflows.",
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
      focus: "Riffty, benchmarks, quality, deterministic remediation",
      description: "Static analysis, performance profiling, reproducible benchmarks, and deterministic code quality.",
      accent: "blue",
    },
    "developer-tools-integration": {
      id: "developer-tools-integration",
      name: "Developer Tools & Integration",
      focus: "Airbyte, YugabyteDB, connectors, APIs",
      description: "Hands-on integration labs with modern data pipelines, distributed databases, and developer infrastructure.",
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
    blog: "Authoritative, practical, architecture-first with reproducible code examples, financial-grade rigor, and trade-off analysis.",
    linkedin: "Strong opening hook grounded in a real engineering pain point, scannable short paragraphs, 3-5 bulleted lessons, conversational closing question.",
    "x-twitter": "High-signal technical thread. First tweet hooks with the problem/metric, middle tweets unpack architecture, last tweet links to the repo. Separate tweets with --- on its own line.",
    newsletter: "Direct-to-inbox engineering essay with a clear subject-ready intro, structured sections, and one concrete takeaway.",
  },
  projects: [
    {
      name: "Financial Data Integration Lab",
      description: "Reproducible data integration lab synchronizing synthetic financial feeds with schema evolution checks and reconciliation monitoring.",
      repoUrl: "https://github.com/fintech-ai-toolbox/fintech-ai-toolbox.github.io",
      tags: ["Fintech", "Airbyte", "Data Quality", "Docker"],
      status: "Experiment",
    },
    {
      name: "GitPress Studio",
      description: "Open-source (Apache 2.0) Git-native Learning & Content Business Platform powering Fintech AI Toolbox.",
      repoUrl: "https://github.com/jonatasemidio/gitpress-studio",
      tags: ["Next.js", "shadcn/ui", "GitHub API", "Apache-2.0"],
      status: "Open Source",
    },
  ],
};

export default gitpressConfig;
