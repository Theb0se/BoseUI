"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TourStep {
  id: string;
  title: string;
  description: string;
}

export interface GuidedTourSpotlightProps {
  steps?: TourStep[];
  className?: string;
}

const DEFAULT_STEPS: TourStep[] = [
  {
    id: "search",
    title: "Quick search",
    description: "Jump to any component or hook using the keyboard shortcut.",
  },
  {
    id: "deploy",
    title: "Preview deploys",
    description: "Every branch spins up an isolated preview link automatically.",
  },
  {
    id: "activity",
    title: "Live status",
    description: "Track build duration and check results directly from this panel.",
  },
];

export function GuidedTourSpotlight({
  steps = DEFAULT_STEPS,
  className,
}: GuidedTourSpotlightProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const ringId = useId();
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [dismissed, setDismissed] = useState(false);

  const activeStep = steps[stepIndex] ?? steps[0];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (dismissed) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setStepIndex((i) => Math.min(steps.length - 1, i + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setStepIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Escape") {
      e.preventDefault();
      setDismissed(true);
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      className={cn(
        "relative w-full max-w-lg rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      {/* Sample mini workspace whose controls get highlighted */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="relative rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300">
            {!dismissed && activeStep?.id === "search" && (
              <motion.span
                layoutId={`tour-spot-${ringId}`}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 32 }
                }
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-lg border-2 border-rose-500 ring-4 ring-rose-500/15"
              />
            )}
            <span className="font-mono text-[11px]">⌘K Search…</span>
          </div>

          <div className="relative rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-neutral-950">
            {!dismissed && activeStep?.id === "deploy" && (
              <motion.span
                layoutId={`tour-spot-${ringId}`}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 32 }
                }
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 rounded-xl border-2 border-rose-500 ring-4 ring-rose-500/15"
              />
            )}
            Deploy
          </div>
        </div>

        <div className="relative rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
          {!dismissed && activeStep?.id === "activity" && (
            <motion.span
              layoutId={`tour-spot-${ringId}`}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 380, damping: 32 }
              }
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-lg border-2 border-rose-500 ring-4 ring-rose-500/15"
            />
          )}
          Last build succeeded in <span className="font-mono tabular-nums text-neutral-900 dark:text-white">14.2s</span>
        </div>
      </div>

      {/* Tour popover */}
      <div className="mt-5 border-t border-neutral-100 pt-4 dark:border-neutral-800/80">
        <AnimatePresence mode="wait" initial={false}>
          {dismissed ? (
            <motion.div
              key="restart"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-between"
            >
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Tour finished
              </span>
              <button
                type="button"
                onClick={() => {
                  setStepIndex(0);
                  setDismissed(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Replay tour</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={activeStep?.id}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="space-y-3"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                    {activeStep?.title}
                  </h3>
                  <span className="font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
                    {stepIndex + 1} / {steps.length}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {activeStep?.description}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setDismissed(true)}
                  className="text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                >
                  Skip
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={stepIndex === 0}
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                    aria-label="Previous step"
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-neutral-200 px-2 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-300"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      stepIndex === steps.length - 1
                        ? setDismissed(true)
                        : setStepIndex((i) => i + 1)
                    }
                    className="inline-flex h-7 items-center gap-1 rounded-md bg-neutral-950 px-2.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                  >
                    <span>{stepIndex === steps.length - 1 ? "Done" : "Next"}</span>
                    {stepIndex < steps.length - 1 && <ArrowRight className="h-3 w-3" />}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default GuidedTourSpotlight;
