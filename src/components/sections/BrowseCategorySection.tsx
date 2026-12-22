import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATALOG_INDEX } from "@/registry/catalog-index";

export function BrowseCategorySection() {
  const categories = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const comp of CATALOG_INDEX) {
      if (comp.category) {
        counts.set(comp.category, (counts.get(comp.category) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, []);

  return (
    <section aria-labelledby="categories-heading">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200/80 pb-4 dark:border-neutral-800/80">
        <div>
          <h2
            id="categories-heading"
            className="font-sans text-xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-2xl"
          >
            Browse by category
          </h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {CATALOG_INDEX.length} components organized across {categories.length} categories.
          </p>
        </div>

        <Link
          href="/components"
          className="text-sm font-medium text-neutral-900 transition-colors hover:text-rose-600 dark:text-neutral-100 dark:hover:text-rose-400"
        >
          All components →
        </Link>
      </div>

      {/* Hairline-ruled directory grid instead of repetitive rounded cards */}
      <ul className="mt-2 grid grid-cols-1 divide-y divide-neutral-200/70 border-b border-neutral-200/70 dark:divide-neutral-800/80 dark:border-neutral-800/80 sm:grid-cols-2 sm:gap-x-10 sm:divide-y-0 lg:grid-cols-3 lg:gap-x-12">
        {categories.map(({ name, count }) => (
          <li
            key={name}
            className="sm:border-b sm:border-neutral-200/70 sm:dark:border-neutral-800/80"
          >
            <Link
              href={`/components?category=${encodeURIComponent(name)}`}
              className="group flex items-center justify-between py-3.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <span className="font-medium text-neutral-900 transition-colors group-hover:text-rose-600 dark:text-neutral-100 dark:group-hover:text-rose-400">
                {name}
              </span>
              <span className="flex items-center gap-2">
                <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                  {count}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose-600 dark:text-neutral-500 dark:group-hover:text-rose-400" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
