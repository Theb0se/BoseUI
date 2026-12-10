import fs from "node:fs";
import path from "node:path";
import { SITE_CONFIG } from "@/config/site";
import { getCatalogComponentBySlug } from "@/registry/generated-catalog";
import { getHookBySlug } from "@/hooks-lib/registry";
import { flushPostHogLogs, postHogLog } from "@/lib/posthog-logger";

export async function GET(
  _req: Request,
  context: { params: Promise<{ type: string; slug: string }> | { type: string; slug: string } }
) {
  const { type, slug } = await Promise.resolve(context.params);

  if (type === "components") {
    const comp = getCatalogComponentBySlug(slug);
    if (!comp) {
      postHogLog("warn", "markdown_doc_not_found", { doc_type: type, slug });
      await flushPostHogLogs();
      return new Response("Not Found", { status: 404 });
    }

    const propsMd =
      comp.props && comp.props.length > 0
        ? comp.props
            .map(
              (p) =>
                `- \`${p.name}\` (\`${p.type}\`${p.default ? `, default: \`${p.default}\`` : ""}): ${p.description}`
            )
            .join("\n")
        : "- None";

    const md = `# ${comp.title}

> ${comp.description}

- **Library**: ${SITE_CONFIG.brandTitle}
- **Category**: ${comp.category}
- **URL**: ${SITE_CONFIG.url}/components/${comp.slug}
- **Install (shadcn CLI)**: \`npx shadcn@latest add ${SITE_CONFIG.url}/r/${comp.slug}.json\`
- **Registry JSON**: ${SITE_CONFIG.url}/r/${comp.slug}.json
- **Dependencies**: ${comp.dependencies.length > 0 ? comp.dependencies.join(", ") : "React, Tailwind CSS"}

## Props

${propsMd}

## Usage

\`\`\`tsx
${comp.usageCode}
\`\`\`

## Source Code (\`${comp.filePath}\`)

\`\`\`tsx
${comp.sourceCode}
\`\`\`
`;

    postHogLog("info", "markdown_doc_served", { doc_type: type, slug });
    await flushPostHogLogs();
    return new Response(md, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  }

  if (type === "hooks") {
    const hook = getHookBySlug(slug);
    if (!hook) {
      postHogLog("warn", "markdown_doc_not_found", { doc_type: type, slug });
      await flushPostHogLogs();
      return new Response("Not Found", { status: 404 });
    }

    let sourceCode = "";
    try {
      sourceCode = fs.readFileSync(path.join(process.cwd(), hook.filePath), "utf-8");
    } catch {
      postHogLog("error", "hook_source_read_failed", { slug });
      sourceCode = "// Source unavailable";
    }

    const paramsMd =
      hook.params.length > 0
        ? hook.params
            .map(
              (p) =>
                `- \`${p.name}\` (\`${p.type}\`${p.default ? `, default: \`${p.default}\`` : ""}): ${p.description}`
            )
            .join("\n")
        : "- None";

    const returnsMd =
      hook.returns.length > 0
        ? hook.returns.map((r) => `- \`${r.name}\` (\`${r.type}\`): ${r.description}`).join("\n")
        : "- `void`";

    const exampleCode = hook.examples[0]?.code ?? "";

    const md = `# ${hook.name}

> ${hook.description}

- **Library**: ${SITE_CONFIG.brandTitle}
- **Category**: ${hook.category}
- **URL**: ${SITE_CONFIG.url}/hooks/${hook.slug}
- **SSR Safe**: ${hook.ssrSafe ? "Yes" : "Client only"}
- **Size**: ${hook.sizeBytes} bytes
- **Dependencies**: ${hook.dependencies.length > 0 ? hook.dependencies.join(", ") : "Zero external dependencies"}

## Parameters

${paramsMd}

## Return Value

${returnsMd}

${exampleCode ? `## Usage\n\n\`\`\`tsx\n${exampleCode}\n\`\`\`\n` : ""}
## Source Code (\`${hook.filePath}\`)

\`\`\`ts
${sourceCode}
\`\`\`
`;

    postHogLog("info", "markdown_doc_served", { doc_type: type, slug });
    await flushPostHogLogs();
    return new Response(md, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  }

  postHogLog("warn", "markdown_doc_not_found", { doc_type: type, slug });
  await flushPostHogLogs();
  return new Response("Not Found", { status: 404 });
}
