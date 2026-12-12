import Link from "next/link";
import { Terminal, Layers, Cpu, ArrowRight } from "lucide-react";
import { CodeViewer } from "@/components/docs/CodeViewer";
import {
  TableOfContentsSidebar,
  type TocItem,
} from "@/components/docs/TableOfContentsSidebar";
import { SITE_CONFIG } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { buildTechArticleSchema, buildBreadcrumbSchema } from "@/lib/schema";

export const metadata = buildMetadata({
  title: `${SITE_CONFIG.name} Docs — shadcn CLI & Manual Install`,
  description: `Step-by-step guide to installing ${SITE_CONFIG.name} React components and zero-dependency hooks via the shadcn CLI or manual TypeScript copy-paste.`,
  path: "/docs",
  ogType: "article",
  keywords: [
    "shadcn cli install",
    "install shadcn custom registry",
    "npx shadcn add custom url",
    "boseui documentation",
    "react tailwind setup",
    "copy paste framer motion setup",
  ],
});

const SHADCN_INSTALL_SNIPPET = `# Install any BoseUI component directly via the official shadcn CLI:
npx shadcn@latest add "${SITE_CONFIG.url}/r/magnetic-button.json"
npx shadcn@latest add "${SITE_CONFIG.url}/r/spotlight-card.json"
npx shadcn@latest add "${SITE_CONFIG.url}/r/elastic-dock.json"`;

const TWO_FILE_WORKFLOW_CODE = `# 1. Create a new component + metadata pair in src/components/ui/
npm run component:new TiltCard

# 2. Edit your two files:
#    - src/components/ui/TiltCard.tsx      (Component code)
#    - src/components/ui/TiltCard.meta.ts  (Title, description, props)

# 3. Sync the catalog and registry JSON files
npm run sync`;

const UTILS_CODE = `import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}`;

export default function DocsPage() {
  const jsonLd = [
    buildTechArticleSchema({
      headline: `${SITE_CONFIG.name} Documentation & CLI Guide`,
      description: `How to install and use ${SITE_CONFIG.name} React components via shadcn CLI or manual copy-paste.`,
      path: "/docs",
      dateModified: "2026-12-07",
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Docs", path: "/docs" },
    ]),
  ];

  const docsTocItems: TocItem[] = [
    { id: "install-cli", label: "1. Install with CLI" },
    { id: "manual-setup", label: "2. Manual Setup" },
    { id: "contributing", label: "3. Contributing" },
  ];

  return (
    <div className="flex min-w-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto min-w-0 w-full max-w-3xl flex-1 px-4 py-8 sm:px-8 lg:py-10">
        {/* Header */}
        <div className="border-b border-neutral-100 pb-8 dark:border-neutral-800/80">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-400 dark:text-neutral-500">
            Getting Started / CLI
          </div>
          <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-4xl">
            Documentation
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-[15px]">
            BoseUI is an open-source React component library built with Framer
            Motion, Tailwind CSS, and TypeScript by{" "}
            <a
              href={SITE_CONFIG.author.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-neutral-950 underline decoration-rose-300 underline-offset-4 dark:text-white dark:decoration-rose-500/60"
            >
              Rishabh Bose
            </a>
            . Install components in seconds using the{" "}
            <code className="rounded border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 font-mono text-xs text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white">
              shadcn
            </code>{" "}
            CLI or copy the source code directly into your project.
          </p>
        </div>

        <div className="mt-10 space-y-10">
          {/* Section 1: Quick Start with shadcn CLI */}
          <section id="install-cli" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black">
                <Terminal className="h-4 w-4" />
              </div>
              <h2 className="font-sans text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
                1. Install with CLI
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Run the command below in your React or Next.js project to download the component and its dependencies automatically:
            </p>

            <CodeViewer
              code={SHADCN_INSTALL_SNIPPET}
              filename="terminal"
              language="bash"
            />
          </section>

          {/* Section 2: Manual Setup & cn() utility */}
          <section id="manual-setup" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black">
                <Layers className="h-4 w-4" />
              </div>
              <h2 className="font-sans text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
                2. Manual Setup (<code className="font-mono text-xs">src/lib/utils.ts</code>)
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              If you prefer copying code manually instead of using the CLI, add this <code className="font-mono text-neutral-800 dark:text-neutral-200">cn()</code> helper for merging Tailwind classes safely:
            </p>

            <CodeViewer
              code={UTILS_CODE}
              filename="src/lib/utils.ts"
              language="ts"
            />
          </section>

          {/* Section 3: The Two-File Contribution Workflow */}
          <section id="contributing" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black">
                <Cpu className="h-4 w-4" />
              </div>
              <h2 className="font-sans text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
                3. Contributing a Component
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Every component consists of two files in <code className="font-mono text-neutral-800 dark:text-neutral-200">src/components/ui/</code>: the component (<code className="font-mono text-neutral-800 dark:text-neutral-200">.tsx</code>) and its metadata (<code className="font-mono text-neutral-800 dark:text-neutral-200">.meta.ts</code>). Read our dedicated{" "}
              <Link
                href="/docs/contributing"
                className="font-medium text-neutral-950 underline decoration-rose-300 underline-offset-4 dark:text-white dark:decoration-rose-500/60"
              >
                Contributing Guide →
              </Link>{" "}
              for complete guidelines, prop schemas, and preview integration.
            </p>

            <CodeViewer
              code={TWO_FILE_WORKFLOW_CODE}
              filename="terminal"
              language="bash"
            />
          </section>

          {/* Bottom CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-6 dark:border-neutral-800 dark:bg-[#0d0d0f]">
            <div>
              <h3 className="font-sans text-sm font-semibold text-neutral-950 dark:text-white">
                Ready to explore?
              </h3>
              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                Try every component live and copy the code in one click.
              </p>
            </div>
            <Link
              href="/components"
              className="inline-flex items-center gap-2 rounded-md border border-neutral-900 bg-neutral-800 px-4 py-2 text-xs font-medium text-white shadow-sm transition-colors hover:bg-neutral-900 dark:border-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              <span>Browse Components</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <TableOfContentsSidebar
        items={docsTocItems}
        secondaryTitle="Navigation"
        secondaryLinks={[
          { href: "/components", label: "All Components" },
          { href: "/hooks", label: "All Hooks" },
          { href: "/docs/contributing", label: "Contributing Guide" },
        ]}
      />
    </div>
  );
}
