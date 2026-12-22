"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CitationSource {
  id: number;
  title: string;
  domain: string;
  excerpt: string;
  href?: string;
}

export interface CitationFootnotePopoverProps {
  sources?: CitationSource[];
  className?: string;
}

const DEFAULT_SOURCES: CitationSource[] = [
  {
    id: 1,
    title: "CSS Transforms Module Level 2",
    domain: "w3.org",
    excerpt: "Compositor-only transform and opacity updates avoid layout recalculation during animation frames.",
    href: "https://www.w3.org/TR/css-transforms-2/",
  },
  {
    id: 2,
    title: "prefers-reduced-motion media feature",
    domain: "developer.mozilla.org",
    excerpt: "Allows sites to minimize non-essential motion for users who opt out at the OS level.",
    href: "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion",
  },
];

function CitationMarker({ source }: { source: CitationSource }) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={ref} className="relative inline-flex align-super">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Citation ${source.id}: ${source.title}`}
        className="ml-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded bg-neutral-200 px-1 font-mono text-[10px] font-medium leading-none text-neutral-800 transition-colors hover:bg-neutral-950 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-white dark:hover:text-neutral-950"
      >
        {source.id}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="region"
            aria-label={`Source ${source.id}`}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="absolute bottom-full left-1/2 z-30 mb-2 w-72 -translate-x-1/2 rounded-xl border border-neutral-200 bg-white p-3.5 text-left align-baseline text-xs shadow-lg dark:border-neutral-800 dark:bg-[#0d0d0f]"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                {source.domain}
              </span>
              {source.href && (
                <a
                  href={source.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${source.title}`}
                  className="text-neutral-400 transition-colors hover:text-neutral-900 dark:hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            <p className="mt-1 font-medium text-neutral-950 dark:text-white">
              {source.title}
            </p>
            <p className="mt-1.5 rounded-md bg-amber-50 px-2 py-1.5 leading-relaxed text-neutral-700 dark:bg-amber-950/30 dark:text-neutral-300">
              “{source.excerpt}”
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}

export function CitationFootnotePopover({
  sources = DEFAULT_SOURCES,
  className,
}: CitationFootnotePopoverProps) {
  const first = sources[0];
  const second = sources[1];

  return (
    <div
      className={cn(
        "max-w-lg rounded-xl border border-neutral-200 bg-white p-6 text-sm leading-relaxed text-neutral-800 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:text-neutral-200",
        className
      )}
    >
      <p>
        Keeping transitions on GPU-friendly properties like transform and opacity avoids expensive layout thrashing during rapid interactions
        {first && <CitationMarker source={first} />}. Always pair kinetic UI with an OS-level reduced-motion fallback so users can opt out cleanly
        {second && <CitationMarker source={second} />}.
      </p>
    </div>
  );
}

export default CitationFootnotePopover;
