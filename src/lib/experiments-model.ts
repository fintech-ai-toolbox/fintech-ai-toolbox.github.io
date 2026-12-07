import matter from "gray-matter";
import gitpressConfig, { type PublicationId } from "@config";
import { slugify } from "./content-model";

export type ExperimentStage =
  | "research"
  | "building"
  | "evidenced"
  | "publishing"
  | "archived";

export type MonetizationStatus =
  | "research"
  | "pitch"
  | "accepted"
  | "published"
  | "paid";

export type ExclusivityRule =
  | "exclusive-article"
  | "canonical-allowed"
  | "non-exclusive";

export const EXPERIMENT_STAGES: ExperimentStage[] = [
  "research",
  "building",
  "evidenced",
  "publishing",
  "archived",
];

export const MONETIZATION_STATUSES: MonetizationStatus[] = [
  "research",
  "pitch",
  "accepted",
  "published",
  "paid",
];

export const EXCLUSIVITY_RULES: ExclusivityRule[] = [
  "non-exclusive",
  "canonical-allowed",
  "exclusive-article",
];

export const PUBLICATION_IDS = Object.keys(
  gitpressConfig.publications
) as PublicationId[];

export interface MonetizationOpportunity {
  publisher: string;
  program: string;
  product: string;
  problem: string;
  deliverable: string;
  exclusivity: ExclusivityRule;
  compensation: string;
  status: MonetizationStatus;
}

export interface ExperimentEvidence {
  reproducible_docker: boolean;
  automated_tests: boolean;
  benchmarks_recorded: boolean;
}

export interface ExperimentFrontmatter {
  title: string;
  slug: string;
  publication: PublicationId;
  stage: ExperimentStage;
  problem: string;
  learning_goals: string[];
  repo_url: string;
  evidence: ExperimentEvidence;
  monetization: MonetizationOpportunity[];
}

export interface ExperimentItem {
  id: string;
  path: string;
  sha?: string;
  frontmatter: ExperimentFrontmatter;
  body: string;
  raw: string;
}

export function isPublicationId(value: unknown): value is PublicationId {
  return typeof value === "string" && PUBLICATION_IDS.includes(value as PublicationId);
}

export function isExperimentStage(value: unknown): value is ExperimentStage {
  return typeof value === "string" && EXPERIMENT_STAGES.includes(value as ExperimentStage);
}

export function isMonetizationStatus(value: unknown): value is MonetizationStatus {
  return (
    typeof value === "string" &&
    MONETIZATION_STATUSES.includes(value as MonetizationStatus)
  );
}

export function isExclusivityRule(value: unknown): value is ExclusivityRule {
  return typeof value === "string" && EXCLUSIVITY_RULES.includes(value as ExclusivityRule);
}

export function buildExperimentPath(slug: string): string {
  const safeSlug = slugify(slug);
  return `${gitpressConfig.contentRoot}/${gitpressConfig.experimentsFolder}/${safeSlug}.md`;
}

export function validateExperimentPath(filePath: string): string {
  const normalized = filePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const expectedPrefix = `${gitpressConfig.contentRoot}/${gitpressConfig.experimentsFolder}/`;
  if (normalized.includes("..") || !normalized.startsWith(expectedPrefix)) {
    throw new Error(`Invalid experiment path outside ${expectedPrefix}: ${filePath}`);
  }
  if (!normalized.endsWith(".md")) {
    throw new Error(`Experiment file must end with .md: ${filePath}`);
  }
  return normalized;
}

function normalizeMonetization(raw: unknown): MonetizationOpportunity[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
    .map((entry) => ({
      publisher: String(entry.publisher ?? "").trim(),
      program: String(entry.program ?? "").trim(),
      product: String(entry.product ?? "").trim(),
      problem: String(entry.problem ?? "").trim(),
      deliverable: String(entry.deliverable ?? "").trim(),
      exclusivity: isExclusivityRule(entry.exclusivity)
        ? entry.exclusivity
        : "non-exclusive",
      compensation: String(entry.compensation ?? "").trim(),
      status: isMonetizationStatus(entry.status) ? entry.status : "research",
    }))
    .filter((op) => op.publisher.length > 0 || op.program.length > 0);
}

function normalizeEvidence(raw: unknown): ExperimentEvidence {
  if (!raw || typeof raw !== "object") {
    return {
      reproducible_docker: false,
      automated_tests: false,
      benchmarks_recorded: false,
    };
  }
  const obj = raw as Record<string, unknown>;
  return {
    reproducible_docker: Boolean(obj.reproducible_docker),
    automated_tests: Boolean(obj.automated_tests),
    benchmarks_recorded: Boolean(obj.benchmarks_recorded),
  };
}

export function parseExperimentMarkdown(
  filePath: string,
  rawMarkdown: string,
  sha?: string
): ExperimentItem {
  const parsed = matter(rawMarkdown);
  const data = parsed.data as Record<string, unknown>;
  const fileBaseName = filePath.split("/").pop()?.replace(/\.md$/i, "") ?? "experiment";

  const slug =
    typeof data.slug === "string" && data.slug.trim()
      ? slugify(data.slug)
      : slugify(fileBaseName);

  const title =
    typeof data.title === "string" && data.title.trim()
      ? data.title.trim()
      : fileBaseName
          .split("-")
          .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
          .join(" ");

  const learningGoals = Array.isArray(data.learning_goals)
    ? data.learning_goals.map((g) => String(g).trim()).filter(Boolean)
    : [];

  const frontmatter: ExperimentFrontmatter = {
    title,
    slug,
    publication: isPublicationId(data.publication)
      ? data.publication
      : "financial-engineering",
    stage: isExperimentStage(data.stage) ? data.stage : "research",
    problem: typeof data.problem === "string" ? data.problem.trim() : "",
    learning_goals: learningGoals,
    repo_url: typeof data.repo_url === "string" ? data.repo_url.trim() : "",
    evidence: normalizeEvidence(data.evidence),
    monetization: normalizeMonetization(data.monetization),
  };

  return {
    id: filePath,
    path: filePath,
    sha,
    frontmatter,
    body: parsed.content.trim(),
    raw: rawMarkdown,
  };
}

export function serializeExperimentMarkdown(
  frontmatter: ExperimentFrontmatter,
  body: string
): string {
  const clean: Record<string, unknown> = {
    title: frontmatter.title.trim(),
    slug: slugify(frontmatter.slug || frontmatter.title),
    publication: frontmatter.publication,
    stage: frontmatter.stage,
    problem: frontmatter.problem.trim(),
    learning_goals: frontmatter.learning_goals.map((g) => g.trim()).filter(Boolean),
    repo_url: frontmatter.repo_url.trim(),
    evidence: {
      reproducible_docker: Boolean(frontmatter.evidence.reproducible_docker),
      automated_tests: Boolean(frontmatter.evidence.automated_tests),
      benchmarks_recorded: Boolean(frontmatter.evidence.benchmarks_recorded),
    },
    monetization: frontmatter.monetization.map((op) => ({
      publisher: op.publisher.trim(),
      program: op.program.trim(),
      product: op.product.trim(),
      problem: op.problem.trim(),
      deliverable: op.deliverable.trim(),
      exclusivity: op.exclusivity,
      compensation: op.compensation.trim(),
      status: op.status,
    })),
  };

  return matter.stringify(`${body.trim()}\n`, clean);
}

export function buildExperimentContextForAI(experiment: ExperimentItem): string {
  const fm = experiment.frontmatter;
  const pub = gitpressConfig.publications[fm.publication];
  const oppLines = fm.monetization.map(
    (op) =>
      `- Publisher: ${op.publisher} (${op.program}) | Product: ${op.product} | Deliverable: ${op.deliverable} | Exclusivity: ${op.exclusivity} | Status: ${op.status}`
  );

  return [
    `# ${fm.title}`,
    `Publication Track: ${pub.name} (${pub.focus})`,
    `Market Problem: ${fm.problem}`,
    fm.repo_url ? `GitHub Repository: ${fm.repo_url}` : "",
    fm.learning_goals.length > 0
      ? `Learning Goals:\n${fm.learning_goals.map((g) => `- ${g}`).join("\n")}`
      : "",
    oppLines.length > 0 ? `Monetization Opportunities:\n${oppLines.join("\n")}` : "",
    experiment.body ? `Experiment Notes:\n${experiment.body}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
