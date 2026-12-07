#!/usr/bin/env node
import fs from "fs/promises";
import path from "path";
import { pathToFileURL } from "url";
import type { PulseComponentMeta } from "../src/types/component";
import { SITE_CONFIG } from "../src/config/site";
import { resolveMetaFilePath, toKebabCase } from "./generate-registry";
import { BLOG_POSTS } from "../src/lib/blog";
import { HOOKS_REGISTRY } from "../src/hooks-lib/registry";

export async function generateSeo() {
  const rootDir = process.cwd();
  const uiDir = path.join(rootDir, "src", "components", "ui");
  const publicDir = path.join(rootDir, "public");

  const writeWithRetry = async (
    targetPath: string,
    content: string,
    retries = 5
  ) => {
    for (let i = 0; i < retries; i++) {
      try {
        await fs.writeFile(targetPath, content, "utf-8");
        return;
      } catch (err: any) {
        if (i === retries - 1) throw err;
        await new Promise((r) => setTimeout(r, 150 * (i + 1)));
      }
    }
  };

  await fs.mkdir(publicDir, { recursive: true });

  const entries = await fs.readdir(uiDir);
  const componentFiles = entries
    .filter((f) => f.endsWith(".tsx") && !f.endsWith(".meta.ts"))
    .sort();

  const discovered: Array<{
    slug: string;
    componentName: string;
    meta: PulseComponentMeta;
  }> = [];

  for (const file of componentFiles) {
    const componentName = file.replace(/\.tsx$/, "");
    const slug = toKebabCase(componentName);
    const metaPath = await resolveMetaFilePath(uiDir, componentName);
    const metaModule = await import(
      `${pathToFileURL(metaPath).href}?t=${Date.now()}`
    );
    const meta: PulseComponentMeta =
      metaModule.meta ||
      metaModule.default ||
      metaModule[`${componentName}Meta`];
    discovered.push({ slug, componentName, meta });
  }

  // 1. Generate concise public/llms.txt (llmstxt.org index)
  const componentIndexLinks = discovered
    .map(
      ({ slug, meta }) =>
        `- [${meta.title}](${SITE_CONFIG.url}/components/${slug}.md): ${meta.description}`
    )
    .join("\n");

  const hookIndexLinks = HOOKS_REGISTRY.map(
    (hook) =>
      `- [${hook.name}](${SITE_CONFIG.url}/hooks/${hook.slug}.md): ${hook.description}`
  ).join("\n");

  const blogSections = BLOG_POSTS.map(
    (post) => `- [${post.title}](${SITE_CONFIG.url}/blog/${post.slug}): ${post.description}`
  ).join("\n");

  const llmsTxt = `# ${SITE_CONFIG.brandTitle}

> ${SITE_CONFIG.description}

- Full Documentation Bundle: ${SITE_CONFIG.url}/llms-full.txt
- Registry JSON Index: ${SITE_CONFIG.url}/registry.json
- Author: ${SITE_CONFIG.author.name} (${SITE_CONFIG.author.portfolio})
- GitHub: ${SITE_CONFIG.author.repo}

## Docs & Info

- [Documentation & CLI Guide](${SITE_CONFIG.url}/docs): Install components with the shadcn CLI or manual TypeScript copy-paste.
- [About ${SITE_CONFIG.name}](${SITE_CONFIG.url}/about): Project overview, author, and entity disambiguation.
- [Changelog](${SITE_CONFIG.url}/changelog): Dated release notes and version history.

## Components (${discovered.length})

${componentIndexLinks}

## Zero-Dependency React Hooks (${HOOKS_REGISTRY.length})

${hookIndexLinks}

## Engineering Blog (${BLOG_POSTS.length})

${blogSections}
`;

  await writeWithRetry(path.join(publicDir, "llms.txt"), llmsTxt);

  // 2. Generate complete public/llms-full.txt
  const llmsSections = discovered
    .map(({ slug, componentName, meta }) => {
      const propsMarkdown = (meta.props || [])
        .map(
          (p) =>
            `  - \`${p.name}\` (${p.type}${p.default ? `, default: ${p.default}` : ""}): ${p.description}`,
        )
        .join("\n");

      return `### ${meta.title} (\`${componentName}\`)
- **Slug**: \`${slug}\`
- **Category**: ${meta.category || "Motion"}
- **Tagline**: ${meta.tagline}
- **Description**: ${meta.description}
- **Docs URL**: ${SITE_CONFIG.url}/components/${slug}
- **Markdown**: ${SITE_CONFIG.url}/components/${slug}.md
- **shadcn CLI Install**: \`npx shadcn@latest add ${SITE_CONFIG.url}/r/${slug}.json\`
- **Registry Manifest**: ${SITE_CONFIG.url}/r/${slug}.json
- **Key Features**:
${(meta.features || []).map((f) => `  - ${f}`).join("\n")}
- **Accessibility**:
${(meta.accessibility || []).map((a) => `  - ${a}`).join("\n")}
- **Props**:
${propsMarkdown}
- **Usage Example**:
\`\`\`tsx
${meta.usageCode}
\`\`\``;
    })
    .join("\n\n---\n\n");

  const hookFullSections = HOOKS_REGISTRY.map((hook) => {
    const paramsMd = hook.params
      .map((p) => `  - \`${p.name}\` (${p.type}${p.default ? `, default: ${p.default}` : ""}): ${p.description}`)
      .join("\n");
    const example = hook.examples[0]?.code ?? "";
    return `### ${hook.name} (\`${hook.slug}\`)
- **Category**: ${hook.category}
- **SSR Safe**: ${hook.ssrSafe ? "Yes" : "Client only"}
- **Size**: ${hook.sizeBytes} bytes
- **Description**: ${hook.description}
- **Docs URL**: ${SITE_CONFIG.url}/hooks/${hook.slug}
- **Markdown**: ${SITE_CONFIG.url}/hooks/${hook.slug}.md
- **Parameters**:
${paramsMd}
${example ? `- **Usage Example**:\n\`\`\`tsx\n${example}\n\`\`\`` : ""}`;
  }).join("\n\n---\n\n");

  const llmsFullTxt = `# ${SITE_CONFIG.brandTitle} — Full Documentation Bundle

> ${SITE_CONFIG.description}
> Crafted by ${SITE_CONFIG.author.name} (${SITE_CONFIG.author.portfolio})

## Overview
- **Library**: ${SITE_CONFIG.name}
- **Website**: ${SITE_CONFIG.url}
- **Author**: ${SITE_CONFIG.author.name} — GitHub: ${SITE_CONFIG.author.github} | X: ${SITE_CONFIG.author.xUrl} | Email: ${SITE_CONFIG.author.email}
- **Stack**: Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion
- **Registry Index**: ${SITE_CONFIG.url}/registry.json

## Blog & Articles (${BLOG_POSTS.length})
${blogSections}

## Kinetic Components (${discovered.length})

${llmsSections}

## Zero-Dependency React Hooks (${HOOKS_REGISTRY.length})

${hookFullSections}
`;

  await writeWithRetry(path.join(publicDir, "llms-full.txt"), llmsFullTxt);

  console.log(`\x1b[32m✔ SEO/AEO Artifacts Generated:\x1b[0m`);
  console.log(
    `  ├─ \x1b[36mpublic/llms.txt\x1b[0m (concise index: ${discovered.length} components, ${HOOKS_REGISTRY.length} hooks)`,
  );
  console.log(
    `  └─ \x1b[36mpublic/llms-full.txt\x1b[0m (full AEO documentation bundle)\n`,
  );
}

if (process.argv[1]?.includes("generate-seo")) {
  generateSeo().catch((err) => {
    console.error("\x1b[31m✖ SEO Generation Failed:\x1b[0m", err);
    process.exit(1);
  });
}
