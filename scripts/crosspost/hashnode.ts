import fs from "node:fs";
import path from "node:path";
import { OUT_DIR_PATH, type LoadedPost } from "./shared";

export function exportHashnodeManualPackage(post: LoadedPost): {
  markdownPath: string;
  checklist: string;
} {
  fs.mkdirSync(OUT_DIR_PATH, { recursive: true });
  const markdownPath = path.join(OUT_DIR_PATH, `${post.slug}.hashnode.md`);

  const content = `<!--
  HASHNODE MANUAL CROSS-POST PACKAGE
  Why manual: Hashnode GraphQL API (reads & writes) requires Hashnode Pro ($5/mo).
  
  Checklist:
  1. Open Hashnode Drafts -> New Draft.
  2. Paste Title: ${post.title}
  3. Paste the Markdown body below.
  4. Add Tags: ${post.tags.join(", ")}
  5. Open Post Settings -> SEO / Canonical URL -> Set "Original article URL" to:
     ${post.canonicalUrl}
  6. Publish, then record the Hashnode URL in crosspost/state.json.
-->

${post.markdown}
`;

  fs.writeFileSync(markdownPath, content, "utf-8");

  const checklist = [
    `Hashnode API is paid-only (Hashnode Pro $5/mo), so manual export was generated instead.`,
    `Saved ready-to-paste Markdown: ${markdownPath}`,
    `Manual steps:`,
    `  1. Open Hashnode Editor -> New Draft`,
    `  2. Title: ${post.title}`,
    `  3. Tags: ${post.tags.join(", ")}`,
    `  4. Settings -> Original article URL (Canonical): ${post.canonicalUrl}`,
    `  5. Publish and verify canonical tag in page source.`,
  ].join("\n");

  return { markdownPath, checklist };
}
