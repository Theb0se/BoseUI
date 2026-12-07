import React from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const metadata = buildMetadata({
  title: `Terms & MIT License`,
  description: `MIT License and terms of use for ${SITE_CONFIG.name} open-source React components and TypeScript hooks.`,
  path: "/terms",
});

export default function TermsPage() {
  const jsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Terms & License", path: "/terms" },
  ]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
        Terms &amp; MIT License
      </h1>
      <p className="mt-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">
        Last updated: 2026-12-07
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
            MIT License
          </h2>
          <p>
            All components and hooks published in {SITE_CONFIG.name} are released under
            the MIT License. You are free to use, copy, modify, merge, publish, and
            distribute them in personal and commercial projects.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
            Warranty Disclaimer
          </h2>
          <p>
            The software is provided &ldquo;as is&rdquo;, without warranty of any kind,
            express or implied. In no event shall the authors or copyright holders be
            liable for any claim, damages, or other liability arising from use of the
            code.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
            Source &amp; Contact
          </h2>
          <p>
            Full source is hosted at{" "}
            <a
              href={SITE_CONFIG.author.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-neutral-950 underline dark:text-white"
            >
              {SITE_CONFIG.author.repo}
            </a>
            . Contact:{" "}
            <a
              href={`mailto:${SITE_CONFIG.author.email}`}
              className="font-medium text-neutral-950 underline dark:text-white"
            >
              {SITE_CONFIG.author.email}
            </a>
            .
          </p>
        </section>
      </div>

      <div className="mt-10 border-t border-neutral-200 pt-6 text-xs dark:border-neutral-800">
        <Link href="/about" className="font-medium text-neutral-900 hover:underline dark:text-white">
          About {SITE_CONFIG.name} →
        </Link>
      </div>
    </main>
  );
}
