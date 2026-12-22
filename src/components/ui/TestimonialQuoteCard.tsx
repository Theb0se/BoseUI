"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  initials: string;
  avatarBg?: string;
}

export interface TestimonialQuoteCardProps {
  items?: TestimonialItem[];
  className?: string;
}

const DEFAULT_ITEMS: TestimonialItem[] = [
  {
    id: "1",
    quote:
      "We swapped four fragile animation hooks for two BoseUI components and cut our settings dialog code in half.",
    author: "Ananya Rao",
    role: "Staff Frontend Engineer",
    company: "Northstar",
    initials: "AR",
    avatarBg: "bg-indigo-600",
  },
  {
    id: "2",
    quote:
      "The reduced-motion defaults actually work out of the box. Our accessibility audit passed on the first try.",
    author: "David Kim",
    role: "Design Engineer",
    company: "Fieldwork",
    initials: "DK",
    avatarBg: "bg-emerald-600",
  },
  {
    id: "3",
    quote:
      "Copy the file, tweak two Tailwind tokens, and it looks like it was written specifically for our app.",
    author: "Claire Martin",
    role: "Product Designer",
    company: "Kite Labs",
    initials: "CM",
    avatarBg: "bg-rose-500",
  },
];

export function TestimonialQuoteCard({
  items = DEFAULT_ITEMS,
  className,
}: TestimonialQuoteCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const active = safeItems[index % safeItems.length];

  const step = (delta: number) => {
    setDirection(delta);
    setIndex((prev) => (prev + delta + safeItems.length) % safeItems.length);
  };

  return (
    <article
      className={cn(
        "relative flex w-full max-w-md flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      <div>
        <motion.div
          key={`icon-${active.id}`}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="mb-4 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400"
          aria-hidden="true"
        >
          <Quote className="h-4 w-4" />
        </motion.div>

        <div className="relative min-h-[84px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.blockquote
              key={active.id}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * 14 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * -14 }
              }
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="text-[15px] leading-relaxed text-neutral-800 dark:text-neutral-200"
            >
              “{active.quote}”
            </motion.blockquote>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4 dark:border-neutral-800/80">
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`author-${active.id}`}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="flex items-center gap-3"
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
                  active.avatarBg ?? "bg-neutral-800"
                )}
                aria-hidden="true"
              >
                {active.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-neutral-950 dark:text-white">
                  {active.author}
                </p>
                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {active.role}, {active.company}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {safeItems.length > 1 && (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous quote"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next quote"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {safeItems.length > 1 && (
        <div
          className="mt-3 flex items-center gap-1.5"
          role="tablist"
          aria-label="Quote navigation"
        >
          {safeItems.map((item, i) => {
            const isCurrent = i === index % safeItems.length;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Show quote ${i + 1}`}
                onClick={() => {
                  setDirection(i >= index ? 1 : -1);
                  setIndex(i);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-200",
                  isCurrent
                    ? "w-5 bg-neutral-950 dark:bg-white"
                    : "w-1.5 bg-neutral-200 hover:bg-neutral-400 dark:bg-neutral-700 dark:hover:bg-neutral-500"
                )}
              />
            );
          })}
        </div>
      )}
    </article>
  );
}

export default TestimonialQuoteCard;
