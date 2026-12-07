export type ContentFormat = "blog" | "linkedin" | "x-twitter" | "newsletter";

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
    name: "GitPress Studio",
    tagline: "Git-native engineering writing, content pipeline & automated multi-channel publishing.",
    author: "Jonatas Emidio",
    authorRole: "Staff Software Engineer & Tooling Builder",
    bio: "Building deterministic developer tools, high-performance compilers, and open-source publishing workflows powered directly by Git.",
    githubUsername: "jonatasemidio",
    defaultRepo: "jonatasemidio/gitpress-studio",
    defaultBranch: "main",
    socialLinks: {
      github: "https://github.com/jonatasemidio",
      linkedin: "https://linkedin.com/in/jonatasemidio",
      twitter: "https://x.com/jonatasemidio",
    },
  },
  contentRoot: "content",
  formats: {
    blog: {
      id: "blog",
      label: "Blog",
      folder: "blog",
      defaultTone: "deep technical breakdown with code blocks and architecture takeaways",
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
    blog: "Authoritative, practical, architecture-first with concrete code examples and trade-off analysis.",
    linkedin: "Strong opening hook, scannable short paragraphs, 3-5 bulleted engineering lessons, conversational closing question.",
    "x-twitter": "High-signal technical thread. First tweet hooks with the problem/metric, middle tweets unpack architecture, last tweet links to the repo. Separate tweets with --- on its own line.",
    newsletter: "Direct-to-inbox engineering essay with a clear subject-ready intro, structured sections, and one concrete takeaway.",
  },
  projects: [
    {
      name: "GitPress Studio",
      description: "Dual-mode open-source portfolio and Git-native multi-channel content studio with encrypted GitHub Actions Secret sync.",
      repoUrl: "https://github.com/jonatasemidio/gitpress-studio",
      tags: ["Next.js", "shadcn/ui", "GitHub API", "TypeScript"],
      status: "Open Source",
    },
    {
      name: "Rust Lexer Engine",
      description: "Zero-copy streaming tokenizer written in Rust with deterministic span tracking and incremental reparsing.",
      repoUrl: "https://github.com/jonatasemidio/rust-lexer",
      tags: ["Rust", "Compilers", "Performance"],
      status: "Active",
    },
    {
      name: "Riffter Pipeline Harness",
      description: "Composable deterministic plugin harness & bounded verification loop for AI-assisted software engineering.",
      repoUrl: "https://github.com/jonatasemidio/riffter",
      tags: ["Java", "Rust", "SDLC", "Verification"],
      status: "Open Source",
    },
  ],
};

export default gitpressConfig;
