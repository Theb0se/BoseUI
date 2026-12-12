import React from "react";
import Link from "next/link";
import { ArrowRight, Github, Mail, ExternalLink } from "lucide-react";
import { BuyMeAChai } from "@/components/layout/BuyMeAChai";
import { SITE_CONFIG } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import {
  buildOrganizationSchema,
  buildBreadcrumbSchema,
} from "@/lib/schema";
import { CATALOG_INDEX } from "@/registry/catalog-index";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";

export const metadata = buildMetadata({
  title: `About ${SITE_CONFIG.name}`,
  description: `${SITE_CONFIG.brandTitle}. Learn about the open-source React component and zero-dependency hooks library by ${SITE_CONFIG.author.name}.`,
  path: "/about",
  keywords: [SITE_CONFIG.name, SITE_CONFIG.author.name, "open source react ui library"],
});

export default function AboutPage() {
  const jsonLd = [
    buildOrganizationSchema(),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
    ]),
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-neutral-100 pb-8 dark:border-neutral-800/80">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-400 dark:text-neutral-500">
          About {SITE_CONFIG.name}
        </p>
        <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-4xl">
          {SITE_CONFIG.brandTitle}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-base">
          {SITE_CONFIG.name} is an independent, open-source software project created by{" "}
          <strong className="font-semibold text-neutral-950 dark:text-white">
            {SITE_CONFIG.author.name}
          </strong>{" "}
          for React, Next.js, Tailwind CSS, and Framer Motion developers. It is not
          affiliated with Bose Corporation (the audio manufacturer).
        </p>
      </header>

      <section className="mt-10 space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
          What {SITE_CONFIG.name} Ships
        </h2>
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Every component is distributed as copy-paste TypeScript source code and via
          the shadcn CLI registry (<code className="font-mono">/r/*.json</code>) under
          the MIT license, so you own the code in your repository with zero runtime
          lock-in.
        </p>
        <ul className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          <li className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
            <div className="font-mono text-2xl font-bold text-neutral-950 dark:text-white">
              {CATALOG_INDEX.length}
            </div>
            <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
              React UI &amp; motion components with tunable spring physics
            </div>
          </li>
          <li className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
            <div className="font-mono text-2xl font-bold text-neutral-950 dark:text-white">
              {HOOKS_REGISTRY.length}
            </div>
            <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
              Zero-dependency, SSR-safe TypeScript React hooks
            </div>
          </li>
        </ul>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
          Copy-Paste Registry vs. npm UI Packages
        </h2>
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          {SITE_CONFIG.name} follows the shadcn distribution model rather than shipping a
          compiled component package. Here is how that trade-off works in practice:
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-neutral-200 bg-neutral-50 font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
              <tr>
                <th className="px-4 py-3">Dimension</th>
                <th className="px-4 py-3">{SITE_CONFIG.name} (Copy-Paste Registry)</th>
                <th className="px-4 py-3">Traditional npm UI Library</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-neutral-600 dark:divide-neutral-800 dark:text-neutral-400">
              <tr>
                <td className="px-4 py-3 font-medium text-neutral-950 dark:text-white">Source ownership</td>
                <td className="px-4 py-3">Full TypeScript source lives in your repo</td>
                <td className="px-4 py-3">Compiled inside node_modules</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-neutral-950 dark:text-white">Customization</td>
                <td className="px-4 py-3">Edit Tailwind classes, props, and springs directly</td>
                <td className="px-4 py-3">Limited to exposed props or CSS overrides</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-neutral-950 dark:text-white">Hook dependencies</td>
                <td className="px-4 py-3">Zero external dependencies (React + Web APIs)</td>
                <td className="px-4 py-3">Often bundled with transitive runtime packages</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-neutral-950 dark:text-white">Updates</td>
                <td className="px-4 py-3">Opt-in per component when you want changes</td>
                <td className="px-4 py-3">Version bumps apply across all components at once</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
          Author &amp; Contact
        </h2>
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Maintained by {SITE_CONFIG.author.name}. For bug reports, feature requests,
          or security disclosures, reach out through any of the official channels below:
        </p>
        <div className="flex flex-wrap gap-3 pt-1 text-xs">
          <a
            href={SITE_CONFIG.author.issues}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 font-medium text-neutral-900 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:hover:border-neutral-600"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub Issues</span>
          </a>
          <a
            href={SITE_CONFIG.author.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 font-medium text-neutral-900 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:hover:border-neutral-600"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>X ({SITE_CONFIG.author.xHandle})</span>
          </a>
          <a
            href={`mailto:${SITE_CONFIG.author.email}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 font-medium text-neutral-900 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:hover:border-neutral-600"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>{SITE_CONFIG.author.email}</span>
          </a>
          <BuyMeAChai variant="pill" />
        </div>
      </section>

      <nav
        aria-label="Explore BoseUI"
        className="mt-12 flex flex-wrap items-center gap-4 border-t border-neutral-200 pt-6 text-xs dark:border-neutral-800"
      >
        <Link
          href="/components"
          className="inline-flex items-center gap-1 font-medium text-neutral-900 hover:underline dark:text-white"
        >
          <span>Browse Components</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/hooks"
          className="inline-flex items-center gap-1 font-medium text-neutral-900 hover:underline dark:text-white"
        >
          <span>Browse Hooks</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/changelog"
          className="inline-flex items-center gap-1 font-medium text-neutral-900 hover:underline dark:text-white"
        >
          <span>Changelog</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </nav>
    </main>
  );
}
