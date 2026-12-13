"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";

interface AgendaItem {
  id: string;
  label: string;
  time: string;
  done: boolean;
}

const DEFAULT_TASKS: AgendaItem[] = [
  { id: "1", label: "Audit spring stiffness curve", time: "09:30", done: true },
  { id: "2", label: "Ship widget registry v2", time: "11:00", done: false },
  { id: "3", label: "Verify mobile focus rings", time: "14:00", done: false },
  { id: "4", label: "Publish changelog notes", time: "16:30", done: false },
];

export interface SprintAgendaCardProps {
  /** Initial list of agenda tasks */
  initialItems?: AgendaItem[];
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function SprintAgendaCard({
  initialItems = DEFAULT_TASKS,
  className,
}: SprintAgendaCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [items, setItems] = useState<AgendaItem[]>(initialItems);

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  const completed = items.filter((i) => i.done).length;

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-rose-500" />
            <span className="text-xs font-semibold tracking-tight">
              Sprint Agenda
            </span>
          </div>
          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
            {completed}/{items.length}
          </span>
        </div>

        <ul className="mt-3.5 space-y-1.5">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={item.done}
                onClick={() => toggleItem(item.id)}
                className={cn(
                  "flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                  item.done
                    ? "border-neutral-200/60 bg-neutral-50/60 text-neutral-400 dark:border-neutral-800/60 dark:bg-neutral-900/40 dark:text-neutral-500"
                    : "border-neutral-200/90 bg-white text-neutral-900 hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#060708] dark:text-neutral-100"
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <motion.span
                    animate={
                      shouldReduceMotion ? {} : { scale: item.done ? [1, 1.15, 1] : 1 }
                    }
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                      item.done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-neutral-300 bg-transparent dark:border-neutral-700"
                    )}
                  >
                    {item.done && <Check className="h-3 w-3 stroke-[2.5]" />}
                  </motion.span>
                  <span
                    className={cn(
                      "truncate text-xs font-medium",
                      item.done && "line-through"
                    )}
                  >
                    {item.label}
                  </span>
                </div>

                <span className="shrink-0 font-mono text-[10px] tabular-nums text-neutral-400">
                  {item.time}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default SprintAgendaCard;
