"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SmilePlus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ReactionOption {
  emoji: string;
  label: string;
  count: number;
}

export interface ReactionButtonProps {
  reactions?: ReactionOption[];
  className?: string;
}

const DEFAULT_REACTIONS: ReactionOption[] = [
  { emoji: "👍", label: "Like", count: 14 },
  { emoji: "❤️", label: "Love", count: 8 },
  { emoji: "🎉", label: "Celebrate", count: 5 },
  { emoji: "🚀", label: "Ship it", count: 3 },
];

export function ReactionButton({
  reactions = DEFAULT_REACTIONS,
  className,
}: ReactionButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState<ReactionOption[]>(reactions);
  const [selected, setSelected] = useState<string | null>(null);

  const pick = (emoji: string) => {
    setCounts((prev) =>
      prev.map((item) => {
        if (item.emoji === emoji) {
          return {
            ...item,
            count: selected === emoji ? item.count - 1 : item.count + 1,
          };
        }
        if (item.emoji === selected) {
          return { ...item, count: Math.max(0, item.count - 1) };
        }
        return item;
      })
    );
    setSelected((prev) => (prev === emoji ? null : emoji));
    setOpen(false);
  };

  const total = counts.reduce((sum, item) => sum + item.count, 0);
  const activeOption = counts.find((item) => item.emoji === selected);

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
          selected
            ? "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300"
            : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        )}
      >
        {activeOption ? (
          <span className="text-sm leading-none" aria-hidden="true">
            {activeOption.emoji}
          </span>
        ) : (
          <SmilePlus className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span className="tabular-nums">{total}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 4 }}
            transition={{ type: "spring", stiffness: 480, damping: 28 }}
            className="absolute bottom-full left-1/2 z-20 mb-2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900"
          >
            {counts.map((item) => {
              const isSelected = item.emoji === selected;
              return (
                <button
                  key={item.emoji}
                  type="button"
                  role="menuitem"
                  onClick={() => pick(item.emoji)}
                  aria-label={`${item.label} (${item.count})`}
                  className={cn(
                    "flex h-8 min-w-8 items-center justify-center rounded-full px-1.5 text-base transition-transform hover:scale-115 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
                    isSelected && "bg-indigo-50 dark:bg-indigo-500/20"
                  )}
                >
                  {item.emoji}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ReactionButton;
