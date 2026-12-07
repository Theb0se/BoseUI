import React from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const metadata = buildMetadata({
  title: `Privacy Policy`,
  description: `Privacy policy for ${SITE_CONFIG.name} (${SITE_CONFIG.url}), explaining minimal telemetry, local theme preferences, and contact information.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  const jsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Privacy", path: "/privacy" },
  ]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
        Privacy Policy
      </h1>
      <p className="mt-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">
        Last updated: 2026-12-07
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
            1. Overview
          </h2>
          <p>
            {SITE_CONFIG.name} ({SITE_CONFIG.url}) is an open-source React documentation
            and component registry site. We do not require accounts, logins, or
            personal profiles to browse or install components and hooks.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
            2. Analytics &amp; Performance Telemetry
          </h2>
          <p>
            We use privacy-friendly Vercel Analytics and Vercel Speed Insights to
            measure aggregate page views, referral sources, Core Web Vitals, and
            anonymous interaction events (such as copy-code clicks) without selling
            personal data or running third-party ad trackers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
            3. Browser Storage
          </h2>
          <p>
            Your theme preference (<code className="font-mono">boseui-theme</code>) and
            preferred package manager may be saved locally in your browser&apos;s{" "}
            <code className="font-mono">localStorage</code> solely to preserve UI state
            across visits.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
            4. Contact
          </h2>
          <p>
            Questions about this policy can be sent to{" "}
            <a
              href={`mailto:${SITE_CONFIG.author.email}`}
              className="font-medium text-neutral-950 underline dark:text-white"
            >
              {SITE_CONFIG.author.email}
            </a>{" "}
            or opened via{" "}
            <a
              href={SITE_CONFIG.author.issues}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-neutral-950 underline dark:text-white"
            >
              GitHub Issues
            </a>
            .
          </p>
        </section>
      </div>

      <div className="mt-10 border-t border-neutral-200 pt-6 text-xs dark:border-neutral-800">
        <Link href="/terms" className="font-medium text-neutral-900 hover:underline dark:text-white">
          Terms &amp; MIT License →
        </Link>
      </div>
    </main>
  );
}
