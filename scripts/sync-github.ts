#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { SITE_CONFIG } from "../src/config/site";

export const MAX_GITHUB_DESCRIPTION_LEN = 350;
export const MAX_GITHUB_TOPICS = 20;
export const TOPIC_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/;

export interface GitHubMetadataInput {
  repo: string;
  description: string;
  homepage: string;
  topics: readonly string[];
}

export interface GitHubMetadataDiff {
  descriptionChanged: boolean;
  homepageChanged: boolean;
  topicsToAdd: string[];
  topicsToRemove: string[];
}

export function validateGitHubMetadata(input: GitHubMetadataInput): string[] {
  const errors: string[] = [];

  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(input.repo)) {
    errors.push(`Invalid repo slug "${input.repo}". Expected owner/repo.`);
  }

  const desc = input.description.trim();
  if (!desc) {
    errors.push("Description must not be empty.");
  } else if (desc.length > MAX_GITHUB_DESCRIPTION_LEN) {
    errors.push(
      `Description length (${desc.length}) exceeds GitHub limit of ${MAX_GITHUB_DESCRIPTION_LEN} characters.`
    );
  }

  try {
    const u = new URL(input.homepage);
    if (u.protocol !== "https:" && u.protocol !== "http:") {
      errors.push(`Homepage URL must use http or https: ${input.homepage}`);
    }
  } catch {
    errors.push(`Invalid homepage URL: ${input.homepage}`);
  }

  if (input.topics.length > MAX_GITHUB_TOPICS) {
    errors.push(
      `Too many topics (${input.topics.length}). GitHub allows at most ${MAX_GITHUB_TOPICS}.`
    );
  }

  const seen = new Set<string>();
  for (const topic of input.topics) {
    if (!TOPIC_REGEX.test(topic)) {
      errors.push(
        `Invalid topic "${topic}". Must be lowercase alphanumeric with single hyphens only (1-50 chars).`
      );
    }
    if (seen.has(topic)) {
      errors.push(`Duplicate topic "${topic}".`);
    }
    seen.add(topic);
  }

  return errors;
}

export function computeGitHubMetadataDiff(
  current: { description: string | null; homepageUrl: string | null; topics: string[] },
  desired: GitHubMetadataInput,
  removeExtra = false
): GitHubMetadataDiff {
  const currentSet = new Set(current.topics.map((t) => t.toLowerCase()));
  const desiredSet = new Set(desired.topics);

  const topicsToAdd = desired.topics.filter((t) => !currentSet.has(t));
  const topicsToRemove = removeExtra
    ? current.topics.map((t) => t.toLowerCase()).filter((t) => !desiredSet.has(t))
    : [];

  return {
    descriptionChanged: (current.description ?? "").trim() !== desired.description.trim(),
    homepageChanged: (current.homepageUrl ?? "").trim() !== desired.homepage.trim(),
    topicsToAdd,
    topicsToRemove,
  };
}

function runGh(args: string[]): string {
  return execFileSync("gh", args, { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] });
}

export function main(argv = process.argv.slice(2)) {
  const apply = argv.includes("--apply");
  const removeExtra = argv.includes("--remove-extra");

  const desired: GitHubMetadataInput = {
    repo: SITE_CONFIG.repoSlug,
    description: SITE_CONFIG.description,
    homepage: SITE_CONFIG.url,
    topics: SITE_CONFIG.topics,
  };

  const errors = validateGitHubMetadata(desired);
  if (errors.length > 0) {
    console.error("Validation failed:");
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  let current = { description: null as string | null, homepageUrl: null as string | null, topics: [] as string[] };
  try {
    const raw = runGh([
      "repo",
      "view",
      desired.repo,
      "--json",
      "description,homepageUrl,repositoryTopics",
    ]);
    const parsed = JSON.parse(raw) as {
      description?: string | null;
      homepageUrl?: string | null;
      repositoryTopics?: Array<{ name: string }>;
    };
    current = {
      description: parsed.description ?? null,
      homepageUrl: parsed.homepageUrl ?? null,
      topics: (parsed.repositoryTopics ?? []).map((t) => t.name),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`Unable to query GitHub via gh CLI (${msg}).`);
    console.error("Install GitHub CLI and run `gh auth login`, then retry.");
    process.exit(1);
  }

  const diff = computeGitHubMetadataDiff(current, desired, removeExtra);

  console.log(`\nGitHub Metadata Diff for ${desired.repo} (${apply ? "APPLY" : "DRY RUN"}):`);
  console.log(`  description: ${diff.descriptionChanged ? `"${current.description ?? ""}" -> "${desired.description}"` : "(unchanged)"}`);
  console.log(`  homepage:    ${diff.homepageChanged ? `"${current.homepageUrl ?? ""}" -> "${desired.homepage}"` : "(unchanged)"}`);
  console.log(`  + topics:    ${diff.topicsToAdd.length ? diff.topicsToAdd.join(", ") : "(none)"}`);
  console.log(`  - topics:    ${diff.topicsToRemove.length ? diff.topicsToRemove.join(", ") : "(none)"}`);

  if (!apply) {
    console.log("\nDry run complete. Re-run with --apply to update GitHub.");
    return;
  }

  const editArgs = ["repo", "edit", desired.repo];
  if (diff.descriptionChanged) editArgs.push("--description", desired.description);
  if (diff.homepageChanged) editArgs.push("--homepage", desired.homepage);
  for (const t of diff.topicsToAdd) editArgs.push("--add-topic", t);
  for (const t of diff.topicsToRemove) editArgs.push("--remove-topic", t);

  if (editArgs.length === 3) {
    console.log("\nNothing to update.");
    return;
  }

  runGh(editArgs);
  console.log("\nGitHub repository metadata updated.");
}

if (process.argv[1]?.includes("sync-github")) {
  main();
}
