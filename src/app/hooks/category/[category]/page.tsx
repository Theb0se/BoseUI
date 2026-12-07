import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/schema";

function toCategorySlug(category: string): string {
  return category.toLowerCase().replace(/\s+/g, "-");
}

function getAllHookCategories(): string[] {
  return Array.from(new Set(HOOKS_REGISTRY.map((h) => h.category)));
}

function findHookCategoryBySlug(slug: string): string | undefined {
  return getAllHookCategories().find((cat) => toCategorySlug(cat) === slug.toLowerCase());
}

export function generateStaticParams() {
  return getAllHookCategories().map((cat) => ({ category: toCategorySlug(cat) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }> | { category: string };
}) {
  const { category: slug } = await Promise.resolve(params);
  const category = findHookCategoryBySlug(slug);
  if (!category) return {};

  const items = HOOKS_REGISTRY.filter((h) => h.category === category);
  return buildMetadata({
    title: `React ${category} Hooks (${items.length})`,
    description: `Browse ${items.length} zero-dependency, SSR-safe React ${category.toLowerCase()} hooks in strict TypeScript.`,
    path: `/hooks/category/${toCategorySlug(category)}`,
    keywords: [`react ${category.toLowerCase()} hooks`, "typescript react hooks"],
  });
}

export default async function HookCategoryPage({
  params,
}: {
  params: Promise<{ category: string }> | { category: string };
}) {
  const { category: slug } = await Promise.resolve(params);
  const category = findHookCategoryBySlug(slug);
  if (!category) notFound();

  const items = HOOKS_REGISTRY.filter((h) => h.category === category);
  const catSlug = toCategorySlug(category);
  const jsonLd = [
    buildCollectionPageSchema({
      name: `React ${category} Hooks`,
      description: `${items.length} zero-dependency React ${category.toLowerCase()} hooks.`,
      path: `/hooks/category/${catSlug}`,
      numberOfItems: items.length,
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Hooks", path: "/hooks" },
      { name: category, path: `/hooks/category/${catSlug}` },
    ]),
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-500">
        <Link href="/hooks" className="hover:text-neutral-950 dark:hover:text-white">
          Hooks
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-neutral-950 dark:text-white">{category}</span>
      </nav>

      <header className="mt-4 border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
          React {category} Hooks
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
          {items.length} SSR-safe, zero-dependency {category.toLowerCase()} hooks written in strict TypeScript.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((hook) => (
          <Link
            key={hook.slug}
            href={`/hooks/${hook.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-600"
          >
            <div>
              <h2 className="font-mono text-sm font-semibold text-neutral-950 dark:text-white">
                {hook.name}
              </h2>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                {hook.description}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-neutral-500">
              <span>{hook.sizeBytes} B</span>
              <span className="inline-flex items-center gap-1 text-neutral-900 dark:text-white">
                Open <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 border-t border-neutral-200 pt-6 text-xs dark:border-neutral-800">
        <Link href="/hooks" className="font-medium text-neutral-900 hover:underline dark:text-white">
          ← Browse all hooks
        </Link>
      </div>
    </main>
  );
}
