"use client";

import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SortableRow {
  id: string;
  name: string;
  category: string;
  sizeKb: number;
}

export interface SortableTableProps {
  rows?: SortableRow[];
  className?: string;
}

const DEFAULT_ROWS: SortableRow[] = [
  { id: "1", name: "AnimatedCheckbox", category: "Inputs", sizeKb: 2.1 },
  { id: "2", name: "MorphingSelect", category: "Inputs", sizeKb: 3.4 },
  { id: "3", name: "LiquidProgressBar", category: "Motion", sizeKb: 2.6 },
  { id: "4", name: "SharedTooltipGroup", category: "Overlays", sizeKb: 2.2 },
  { id: "5", name: "AddToCartButton", category: "Buttons", sizeKb: 2.8 },
];

type SortKey = "name" | "category" | "sizeKb";

export function SortableTable({
  rows = DEFAULT_ROWS,
  className,
}: SortableTableProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [asc, setAsc] = useState(true);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setAsc((a) => !a);
    else {
      setSortKey(key);
      setAsc(true);
    }
  };

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv));
      return asc ? cmp : -cmp;
    });
  }, [asc, rows, sortKey]);

  const HeaderBtn = ({ label, col, align = "left" }: { label: string; col: SortKey; align?: "left" | "right" }) => {
    const active = sortKey === col;
    return (
      <button
        type="button"
        onClick={() => toggleSort(col)}
        className={cn(
          "inline-flex items-center gap-1 font-medium transition-colors hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:text-white",
          active ? "text-neutral-950 dark:text-white" : "text-neutral-500 dark:text-neutral-400",
          align === "right" && "flex-row-reverse"
        )}
      >
        <span>{label}</span>
        {active ? (
          <ChevronUp
            className={cn("h-3.5 w-3.5 transition-transform duration-150", !asc && "rotate-180")}
          />
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-50" />
        )}
      </button>
    );
  };

  return (
    <div
      className={cn(
        "w-full max-w-xl overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50/80 dark:border-neutral-800 dark:bg-neutral-900/50">
            <th className="px-4 py-2.5">
              <HeaderBtn label="Component" col="name" />
            </th>
            <th className="px-4 py-2.5">
              <HeaderBtn label="Category" col="category" />
            </th>
            <th className="px-4 py-2.5 text-right">
              <HeaderBtn label="Size" col="sizeKb" align="right" />
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
          {sorted.map((row) => (
            <motion.tr
              key={row.id}
              layout={!shouldReduceMotion}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="hover:bg-neutral-50/60 dark:hover:bg-neutral-900/40"
            >
              <td className="px-4 py-2.5 font-medium text-neutral-950 dark:text-white">
                {row.name}
              </td>
              <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-400">
                {row.category}
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                {row.sizeKb.toFixed(1)} kB
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default SortableTable;
