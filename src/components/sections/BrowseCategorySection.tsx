import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATALOG_INDEX } from "@/registry/catalog-index";

const CATEGORIES = [
  "Motion",
  "Buttons",
  "Cards",
  "Navigation",
  "Text",
  "Backgrounds",
  "Overlays",
  "Inputs",
] as const;

export function BrowseCategorySection() {
  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const comp of CATALOG_INDEX) {
      if (comp.category) {
        counts[comp.category] = (counts[comp.category] || 0) + 1;
      }
    }
    return counts;
  }, []);

  return (
    <section>
      <div className="flex items-baseline justify-between border-b border-neutral-100 pb-4 dark:border-neutral-800/80">
        <h2 className="font-sans text-xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-2xl">
          Browse by category
        </h2>
        <Link
          href="/components"
          className="text-xs font-medium text-neutral-500 transition-colors hover:text-rose-600 dark:text-neutral-400 dark:hover:text-rose-400"
        >
          View all →
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
        {CATEGORIES.map((cat) => {
          const count = categoryCounts[cat] || 0;
          return (
            <Link
              key={cat}
              href={`/components?category=${encodeURIComponent(cat)}`}
              className="group flex items-center justify-between rounded-xl border border-neutral-200/80 bg-white px-4 py-3.5 text-xs transition-colors duration-200 hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700"
            >
              <div>
                <span className="block font-medium text-neutral-950 transition-colors group-hover:text-rose-600 dark:text-white dark:group-hover:text-rose-400">
                  {cat}
                </span>
                <span className="mt-0.5 block font-mono text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
                  {count} {count === 1 ? "component" : "components"}
                </span>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-neutral-300 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose-500 dark:text-neutral-600 dark:group-hover:text-rose-400" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
