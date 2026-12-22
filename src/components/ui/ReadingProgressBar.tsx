"use client";

import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ReadingProgressBarProps {
  /** Use scrollable preview box (true) or full page viewport scroll (false). Default: true */
  contained?: boolean;
  /** Bar color class. Default: "bg-rose-500" */
  colorClassName?: string;
  className?: string;
}

export function ReadingProgressBar({
  contained = true,
  colorClassName = "bg-rose-500",
  className,
}: ReadingProgressBarProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const scrollRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll(
    contained ? { container: scrollRef } : undefined
  );

  const scaleX = useSpring(scrollYProgress, {
    stiffness: shouldReduceMotion ? 10000 : 280,
    damping: shouldReduceMotion ? 1000 : 32,
    restDelta: 0.001,
  });

  if (!contained) {
    return (
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className={cn(
          "fixed left-0 right-0 top-0 z-50 h-0.5",
          colorClassName,
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "relative w-full max-w-md overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      <div className="h-1 w-full bg-neutral-100 dark:bg-neutral-900">
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: "0% 50%" }}
          className={cn("h-full w-full", colorClassName)}
        />
      </div>

      <div
        ref={scrollRef}
        className="h-44 overflow-y-auto overscroll-contain p-4 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400"
      >
        <p className="font-semibold text-neutral-950 dark:text-white">
          Scroll inside this panel
        </p>
        <p className="mt-2">
          A reading progress bar gives readers a quiet sense of where they are in long docs, changelogs, and engineering notes.
        </p>
        <p className="mt-3">
          Driving scaleX from Framer Motion’s useScroll and useSpring keeps updates on the compositor thread without triggering layout recalculation.
        </p>
        <p className="mt-3">
          In production, pass <code className="font-mono">contained=&#123;false&#125;</code> to pin a crisp 2px progress line along the top edge of the browser window.
        </p>
        <p className="mt-3">
          When reduced motion is preferred, spring lag is disabled so the bar tracks scroll position immediately.
        </p>
        <p className="mt-3 pb-4 font-medium text-neutral-900 dark:text-neutral-200">
          End of preview article.
        </p>
      </div>
    </div>
  );
}

export default ReadingProgressBar;
