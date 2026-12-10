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
      <div className="flex items-baseline justify-between border-b border-neutral-200/80 pb-3.5 dark:border-neutral-800">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
          Browse by category
        </h2>
        <Link
          href="/components"
          className="text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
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
              className="group flex items-center justify-between rounded-xl border border-neutral-200/90 bg-white px-4 py-3.5 text-xs transition-all duration-200 hover:border-neutral-400 hover:shadow-2xs dark:border-neutral-800 dark:bg-[#0A0A0A] dark:hover:border-neutral-700"
            >
              <div>
                <span className="block font-medium text-neutral-950 dark:text-white">
                  {cat}
                </span>
                <span className="mt-0.5 block font-mono text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
                  {count} {count === 1 ? "component" : "components"}
                </span>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neutral-950 dark:group-hover:text-white" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
