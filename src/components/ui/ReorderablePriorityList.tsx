"use client";

import React, { useState } from "react";
import { Reorder, useReducedMotion } from "framer-motion";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PriorityItem {
  id: string;
  title: string;
  tag: string;
}

export interface ReorderablePriorityListProps {
  items?: PriorityItem[];
  onReorder?: (items: PriorityItem[]) => void;
  className?: string;
}

const DEFAULT_ITEMS: PriorityItem[] = [
  { id: "1", title: "Audit keyboard focus rings", tag: "A11y" },
  { id: "2", title: "Reduce hero bundle size", tag: "Perf" },
  { id: "3", title: "Document spring presets", tag: "Docs" },
  { id: "4", title: "Add reduced-motion checks", tag: "Motion" },
];

export function ReorderablePriorityList({
  items: initialItems = DEFAULT_ITEMS,
  onReorder,
  className,
}: ReorderablePriorityListProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [items, setItems] = useState<PriorityItem[]>(initialItems);

  const handleReorder = (next: PriorityItem[]) => {
    setItems(next);
    onReorder?.(next);
  };

  return (
    <div className={cn("w-full max-w-md", className)}>
      <Reorder.Group
        axis="y"
        values={items}
        onReorder={handleReorder}
        className="space-y-2"
      >
        {items.map((item, idx) => (
          <Reorder.Item
            key={item.id}
            value={item}
            whileDrag={
              shouldReduceMotion
                ? undefined
                : {
                    scale: 1.02,
                    boxShadow: "0 12px 28px -12px rgba(0, 0, 0, 0.25)",
                  }
            }
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="flex cursor-grab items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm active:cursor-grabbing dark:border-neutral-800 dark:bg-[#0d0d0f]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <GripVertical
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500"
              />
              <span className="w-4 shrink-0 font-mono text-xs tabular-nums text-neutral-400 dark:text-neutral-500">
                {idx + 1}
              </span>
              <span className="truncate font-medium text-neutral-900 dark:text-neutral-100">
                {item.title}
              </span>
            </div>
            <span className="shrink-0 rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-[10px] text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
              {item.tag}
            </span>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}

export default ReorderablePriorityList;
