"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChangelogReleaseCardProps {
  version?: string;
  date?: string;
  summary?: string;
  items?: { tag: "Added" | "Fixed" | "Removed"; text: string }[];
  defaultOpen?: boolean;
  className?: string;
}

const DEFAULT_ITEMS = [
  { tag: "Added" as const, text: "AnimatedCheckbox, ElasticRadioGroup, and MorphingSelect." },
  { tag: "Fixed" as const, text: "ProfileCard button alignment on narrow mobile screens." },
  { tag: "Removed" as const, text: "Unused novelty hardware bezel widgets." },
];

const TAG_STYLE = {
  Added: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  Fixed: "bg-sky-500/12 text-sky-700 dark:text-sky-400",
  Removed: "bg-rose-500/12 text-rose-700 dark:text-rose-400",
};

export function ChangelogReleaseCard({
  version = "v2.4.0",
  date = "Dec 22, 2026",
  summary = "Core form controls, smoother morphing buttons, and catalog cleanup.",
  items = DEFAULT_ITEMS,
  defaultOpen = true,
  className,
}: ChangelogReleaseCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [open, setOpen] = useState(defaultOpen);

  return (
    <article className={cn("w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]", className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-md"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold text-neutral-950 dark:text-white">{version}</span>
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">{date}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">{summary}</p>
        </div>
        <ChevronDown className={cn("mt-0.5 h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-150", open && "rotate-180")} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 space-y-2 overflow-hidden border-t border-neutral-100 pt-4 text-xs dark:border-neutral-800/80"
          >
            {items.map((item) => (
              <li key={item.text} className="flex items-start gap-2">
                <span className={cn("shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium", TAG_STYLE[item.tag])}>
                  {item.tag}
                </span>
                <span className="text-neutral-700 dark:text-neutral-300">{item.text}</span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </article>
  );
}

export default ChangelogReleaseCard;
