import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { CATALOG_INDEX } from "@/registry/catalog-index";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/schema";

function toCategorySlug(category: string): string {
  return category.toLowerCase().replace(/\s+/g, "-");
}

function getAllCategories(): string[] {
  return Array.from(new Set(CATALOG_INDEX.map((c) => c.category)));
}

function findCategoryBySlug(slug: string): string | undefined {
  return getAllCategories().find((cat) => toCategorySlug(cat) === slug.toLowerCase());
}

export function generateStaticParams() {
  return getAllCategories().map((cat) => ({ category: toCategorySlug(cat) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }> | { category: string };
}) {
  const { category: slug } = await Promise.resolve(params);
  const category = findCategoryBySlug(slug);
  if (!category) return {};

  const items = CATALOG_INDEX.filter((c) => c.category === category);
  return buildMetadata({
    title: `React ${category} Components (${items.length})`,
    description: `Browse ${items.length} open-source React ${category.toLowerCase()} components built with Framer Motion, Tailwind CSS, and TypeScript.`,
    path: `/components/category/${toCategorySlug(category)}`,
    keywords: [`react ${category.toLowerCase()} components`, `${category.toLowerCase()} ui`],
  });
}

export default async function ComponentCategoryPage({
  params,
}: {
  params: Promise<{ category: string }> | { category: string };
}) {
  const { category: slug } = await Promise.resolve(params);
  const category = findCategoryBySlug(slug);
  if (!category) notFound();

  const items = CATALOG_INDEX.filter((c) => c.category === category);
  const catSlug = toCategorySlug(category);
  const jsonLd = [
    buildCollectionPageSchema({
      name: `React ${category} Components`,
      description: `${items.length} copy-paste React ${category.toLowerCase()} components.`,
      path: `/components/category/${catSlug}`,
      numberOfItems: items.length,
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Components", path: "/components" },
      { name: category, path: `/components/category/${catSlug}` },
    ]),
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-500">
        <Link href="/components" className="hover:text-neutral-950 dark:hover:text-white">
          Components
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-neutral-950 dark:text-white">{category}</span>
      </nav>

      <header className="mt-4 border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
          React {category} Components
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
          {items.length} copy-paste {category.toLowerCase()} primitives built with Framer Motion spring physics, Tailwind CSS, and TypeScript.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.slug}
            href={`/components/${item.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-600"
          >
            <div>
              <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                {item.description}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-neutral-500">
              <span>{item.badges[0] || item.category}</span>
              <span className="inline-flex items-center gap-1 text-neutral-900 dark:text-white">
                Open <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 border-t border-neutral-200 pt-6 text-xs dark:border-neutral-800">
        <Link href="/components" className="font-medium text-neutral-900 hover:underline dark:text-white">
          ← Browse all components
        </Link>
      </div>
    </main>
  );
}
