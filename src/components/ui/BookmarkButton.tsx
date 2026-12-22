"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BookmarkButtonProps {
  bookmarked?: boolean;
  defaultBookmarked?: boolean;
  count?: number;
  onBookmarkChange?: (bookmarked: boolean) => void;
  className?: string;
}

export function BookmarkButton({
  bookmarked: controlledBookmarked,
  defaultBookmarked = false,
  count = 42,
  onBookmarkChange,
  className,
}: BookmarkButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [internal, setInternal] = useState(defaultBookmarked);
  const isControlled = controlledBookmarked !== undefined;
  const active = isControlled ? controlledBookmarked : internal;

  const displayCount =
    active && !defaultBookmarked
      ? count + 1
      : !active && defaultBookmarked
        ? count - 1
        : count;

  const toggle = () => {
    const next = !active;
    if (!isControlled) setInternal(next);
    onBookmarkChange?.(next);
  };

  return (
    <motion.button
      type="button"
      onClick={toggle}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
      aria-pressed={active}
      aria-label={active ? "Remove bookmark" : "Save bookmark"}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
        active
          ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
          : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800",
        className
      )}
    >
      <motion.span
        key={active ? "saved" : "unsaved"}
        initial={shouldReduceMotion ? false : { scale: 0.65, y: -2 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 520, damping: 18 }}
        className="inline-flex"
      >
        <Bookmark
          className={cn("h-3.5 w-3.5", active && "fill-amber-500 text-amber-500")}
          aria-hidden="true"
        />
      </motion.span>
      <span>{active ? "Saved" : "Save"}</span>
      <span className="relative h-4 overflow-hidden border-l border-current/15 pl-2 tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={displayCount}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: active ? 8 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: active ? -8 : 8 }}
            transition={{ type: "spring", stiffness: 460, damping: 28 }}
            className="inline-block leading-4"
          >
            {displayCount}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  );
}

export default BookmarkButton;
