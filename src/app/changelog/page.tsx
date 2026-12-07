import React from "react";
import Link from "next/link";
import { Rss } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema } from "@/lib/schema";
import { CATALOG_INDEX } from "@/registry/catalog-index";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";

export const metadata = buildMetadata({
  title: `Changelog & Release Notes`,
  description: `Release history, new React components, hooks, registry updates, and SEO/AEO improvements for ${SITE_CONFIG.name}.`,
  path: "/changelog",
});

const RELEASES = [
  {
    version: "2.1.0",
    date: "2026-12-07",
    title: "Interactive Spring Physics Tuner, Hooks Search, Registry Hygiene & AEO",
    items: [
      "Added live Spring Physics sliders (stiffness, damping, mass) and presets on spring-enabled component previews with real-time Usage snippet syncing.",
      "Updated shadcn registry manifests (/r/*.json) to use registryDependencies: [\"utils\"] instead of overwriting consumer lib/utils.ts files.",
      "Added all 73 zero-dependency React hooks to the header Command Palette search and XML sitemap.",
      "Updated GitHubContributionGraph to circular cells and automatic right-edge scrolling for latest activity.",
      "Added /llms-full.txt, Markdown page twins (.md), /about, /changelog, /privacy, /terms, and RSS feed.",
    ],
  },
  {
    version: "2.0.0",
    date: "2026-10-10",
    title: `BoseUI v2 — ${CATALOG_INDEX.length} Components & ${HOOKS_REGISTRY.length} Zero-Dependency Hooks`,
    items: [
      `Launched ${CATALOG_INDEX.length} copy-paste React components with Framer Motion spring physics and Tailwind CSS.`,
      `Added ${HOOKS_REGISTRY.length} SSR-safe, zero-dependency TypeScript React hooks under /hooks.`,
      "Added shadcn-compatible registry manifests at /r/[slug].json and /registry.json.",
    ],
  },
];

export default function ChangelogPage() {
  const jsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Changelog", path: "/changelog" },
  ]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
            Changelog
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Dated release notes for {SITE_CONFIG.name} components, hooks, and registry updates.
          </p>
        </div>
        <Link
          href="/rss.xml"
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs text-neutral-700 hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:text-white"
        >
          <Rss className="h-3.5 w-3.5" />
          <span>RSS Feed</span>
        </Link>
      </div>

      <div className="mt-10 space-y-10">
        {RELEASES.map((release) => (
          <article
            key={release.version}
            className="border-b border-neutral-200/70 pb-8 last:border-b-0 dark:border-neutral-800/70"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-md bg-neutral-900 px-2 py-0.5 font-mono text-xs font-semibold text-white dark:bg-white dark:text-black">
                v{release.version}
              </span>
              <time
                dateTime={release.date}
                className="font-mono text-xs text-neutral-500 dark:text-neutral-400"
              >
                {release.date}
              </time>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-neutral-950 dark:text-white">
              {release.title}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
              {release.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400 dark:bg-neutral-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </main>
  );
}
