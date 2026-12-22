"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UpvoteButtonProps {
  voted?: boolean;
  defaultVoted?: boolean;
  count?: number;
  onVoteChange?: (voted: boolean) => void;
  className?: string;
}

export function UpvoteButton({
  voted: controlledVoted,
  defaultVoted = false,
  count = 128,
  onVoteChange,
  className,
}: UpvoteButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [internalVoted, setInternalVoted] = useState(defaultVoted);
  const isControlled = controlledVoted !== undefined;
  const voted = isControlled ? controlledVoted : internalVoted;

  const displayCount =
    voted && !defaultVoted
      ? count + 1
      : !voted && defaultVoted
        ? count - 1
        : count;

  const toggle = () => {
    const next = !voted;
    if (!isControlled) setInternalVoted(next);
    onVoteChange?.(next);
  };

  return (
    <motion.button
      type="button"
      onClick={toggle}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
      aria-pressed={voted}
      aria-label={voted ? `Remove upvote, ${displayCount} votes` : `Upvote, ${displayCount} votes`}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
        voted
          ? "border-orange-300 bg-orange-50 text-orange-600 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300"
          : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800",
        className
      )}
    >
      <motion.span
        key={voted ? "up" : "idle"}
        initial={shouldReduceMotion ? false : { y: voted ? 4 : -3 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 520, damping: 18 }}
        className="inline-flex"
      >
        <ChevronUp className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
      </motion.span>

      <span className="relative h-4 overflow-hidden tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={displayCount}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: voted ? 10 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: voted ? -10 : 10 }}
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

export default UpvoteButton;
