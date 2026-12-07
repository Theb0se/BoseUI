#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {
  OUT_DIR_PATH,
  listAllPosts,
  loadPost,
  loadState,
  preparePost,
  runPreflight,
  saveState,
} from "./shared";
import { buildDevToPayload, publishToDevTo } from "./devto";
import { exportHashnodeManualPackage } from "./hashnode";

function printHelp() {
  console.log(`Usage:
  npm run crosspost -- list
  npm run crosspost -- status
  npm run crosspost -- prepare <slug>
  npm run crosspost -- devto <slug> [--apply] [--publish] [--update]
  npm run crosspost -- hashnode <slug>`);
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];
  const slug = args[1];
  const apply = args.includes("--apply");
  const publish = args.includes("--publish");
  const update = args.includes("--update");

  const state = loadState();

  if (!cmd || cmd === "help" || cmd === "--help") {
    printHelp();
    return;
  }

  if (cmd === "list") {
    const posts = listAllPosts();
    console.log(`\nCross-post candidates (${posts.length} posts):\n`);
    for (const p of posts) {
      const wordCount = p.markdown.split(/\s+/).length;
      const d = state.posts[p.slug]?.devto?.status ?? "not-posted";
      const h = state.posts[p.slug]?.hashnode?.status ?? "not-posted";
      const flag = wordCount >= 100 ? "READY_AFTER_EXPANSION" : "STUB_SKIP";
      console.log(`- ${p.slug} (${wordCount}w, ${p.date}) [${flag}] | dev.to: ${d} | hashnode: ${h}`);
    }
    return;
  }

  if (cmd === "status") {
    const entries = Object.entries(state.posts);
    if (entries.length === 0) {
      console.log("No posts tracked in crosspost/state.json yet.");
      return;
    }
    for (const [s, platforms] of entries) {
      console.log(`${s}:`, JSON.stringify(platforms));
    }
    return;
  }

  if (!slug) {
    console.error("Missing <slug> argument.");
    printHelp();
    process.exit(1);
  }

  const rawPost = loadPost(slug);
  const prepared = preparePost(rawPost);

  if (cmd === "prepare") {
    fs.mkdirSync(OUT_DIR_PATH, { recursive: true });
    const outPath = path.join(OUT_DIR_PATH, `${prepared.slug}.md`);
    fs.writeFileSync(outPath, prepared.markdown, "utf-8");
    console.log(`Prepared Markdown written to ${outPath}`);
    console.log(`Canonical URL: ${prepared.canonicalUrl}`);
    return;
  }

  if (cmd === "hashnode") {
    const { checklist } = exportHashnodeManualPackage(prepared);
    console.log(`\n${checklist}\n`);
    return;
  }

  if (cmd === "devto") {
    const preflight = await runPreflight(prepared, state, "devto", { allowUpdate: update });
    if (!preflight.ok) {
      console.error("Preflight check failed:");
      for (const err of preflight.errors) console.error(`  - ${err}`);
      process.exit(1);
    }

    const payload = buildDevToPayload(prepared, publish);
    console.log(`\n[dev.to ${apply ? "APPLY" : "DRY RUN"}]`);
    console.log(`  Title:         ${payload.article.title}`);
    console.log(`  Tags:          ${payload.article.tags.join(", ")}`);
    console.log(`  Canonical URL: ${payload.article.canonical_url}`);
    console.log(`  Published:     ${payload.article.published}`);
    console.log(`  Body preview:  ${payload.article.body_markdown.slice(0, 200).replace(/\n/g, " ")}...`);

    if (!apply) {
      console.log("\nDry run complete. Pass --apply (with DEVTO_API_KEY) to send.");
      return;
    }

    const apiKey = process.env.DEVTO_API_KEY;
    if (!apiKey) {
      console.error("Missing DEVTO_API_KEY environment variable.");
      process.exit(1);
    }

    const existingId = update ? state.posts[prepared.slug]?.devto?.remoteId : undefined;
    const record = await publishToDevTo(prepared, apiKey, {
      published: publish,
      existingId,
    });
    state.posts[prepared.slug] = {
      ...state.posts[prepared.slug],
      devto: record,
    };
    saveState(state);
    console.log(`\nSynced to dev.to: ${record.remoteUrl} (${record.status})`);
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
