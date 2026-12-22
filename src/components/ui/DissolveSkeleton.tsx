"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DissolveSkeletonProps {
  /** Controlled loading state. */
  loading?: boolean;
  /** Auto-resolve delay in ms when uncontrolled. Default: 1400 */
  autoResolveMs?: number;
  className?: string;
}

export function DissolveSkeleton({
  loading: controlledLoading,
  autoResolveMs = 1400,
  className,
}: DissolveSkeletonProps) {
  const isControlled = controlledLoading !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [internalLoading, setInternalLoading] = useState(true);
  const [cycle, setCycle] = useState(0);

  const loading = isControlled ? controlledLoading : internalLoading;

  useEffect(() => {
    if (isControlled || !internalLoading) return;
    const t = setTimeout(() => setInternalLoading(false), autoResolveMs);
    return () => clearTimeout(t);
  }, [autoResolveMs, cycle, internalLoading, isControlled]);

  const replay = () => {
    if (isControlled) return;
    setInternalLoading(true);
    setCycle((c) => c + 1);
  };

  const reveal = (delay: number) => ({
    initial: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 5 },
    animate: { opacity: 1, y: 0 },
    exit: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 },
    transition: shouldReduceMotion
      ? { duration: 0.08 }
      : { duration: 0.24, delay, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <div
      aria-busy={loading}
      aria-live="polite"
      className={cn(
        "w-full max-w-md rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      <div className="flex items-start gap-3.5">
        {/* Slot 1: Avatar */}
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.div
                key="sk-avatar"
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, delay: 0 }}
                className="h-full w-full animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800"
              />
            ) : (
              <motion.div
                key="real-avatar"
                {...reveal(0)}
                className="flex h-full w-full items-center justify-center rounded-full bg-neutral-950 font-mono text-xs font-semibold text-white dark:bg-white dark:text-neutral-950"
              >
                RB
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Slots 2 & 3: Title & Meta */}
        <div className="min-w-0 flex-1 space-y-2">
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.div
                key="sk-title"
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, delay: 0.05 }}
                className="h-4 w-40 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800"
              />
            ) : (
              <motion.h3
                key="real-title"
                {...reveal(0.06)}
                className="text-sm font-semibold text-neutral-950 dark:text-white"
              >
                Release notes · v2.4
              </motion.h3>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.div
                key="sk-meta"
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, delay: 0.1 }}
                className="h-3 w-28 animate-pulse rounded bg-neutral-100 dark:bg-neutral-900"
              />
            ) : (
              <motion.p
                key="real-meta"
                {...reveal(0.12)}
                className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400"
              >
                Published 2 hours ago
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Slot 4: Body */}
      <div className="mt-4 min-h-[40px]">
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.div
              key="sk-body"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, delay: 0.14 }}
              className="space-y-2"
            >
              <div className="h-3 w-full animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-neutral-100 dark:bg-neutral-900" />
            </motion.div>
          ) : (
            <motion.p
              key="real-body"
              {...reveal(0.18)}
              className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400"
            >
              Added accessible form controls with reduced-motion fallbacks and lighter bundle footprints.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Slot 5: Action / Replay */}
      {!isControlled && (
        <div className="mt-4 flex justify-end border-t border-neutral-100 pt-3 dark:border-neutral-800/80">
          <button
            type="button"
            disabled={loading}
            onClick={replay}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:text-neutral-950 disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{loading ? "Loading..." : "Replay"}</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default DissolveSkeleton;
