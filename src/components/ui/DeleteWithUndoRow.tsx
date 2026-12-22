"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Trash2, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DeleteWithUndoRowProps {
  /** Row title. Default: "design-tokens-v2.json" */
  title?: string;
  /** Secondary metadata. Default: "Updated 12 min ago · 14 KB" */
  meta?: string;
  /** Undo window duration in milliseconds. Default: 5000 */
  undoDurationMs?: number;
  /** Fired once the undo window expires and deletion is finalized. */
  onCommitDelete?: () => void;
  /** Fired if the user clicks Undo. */
  onUndo?: () => void;
  className?: string;
}

export function DeleteWithUndoRow({
  title = "design-tokens-v2.json",
  meta = "Updated 12 min ago · 14 KB",
  undoDurationMs = 5000,
  onCommitDelete,
  onUndo,
  className,
}: DeleteWithUndoRowProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [state, setState] = useState<"idle" | "pending" | "deleted">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const startDelete = () => {
    clearTimer();
    setState("pending");
    timerRef.current = setTimeout(() => {
      setState("deleted");
      onCommitDelete?.();
    }, undoDurationMs);
  };

  const handleUndo = () => {
    clearTimer();
    setState("idle");
    onUndo?.();
  };

  const resetDemo = () => {
    clearTimer();
    setState("idle");
  };

  return (
    <div className={cn("w-full max-w-md", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {state === "idle" && (
          <motion.div
            key="row"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-[#0d0d0f]">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-neutral-950 dark:text-white">
                  {title}
                </p>
                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {meta}
                </p>
              </div>
              <button
                type="button"
                onClick={startDelete}
                aria-label={`Delete ${title}`}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {state === "pending" && (
          <motion.div
            key="undo"
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 text-white dark:border-neutral-200 dark:bg-white dark:text-neutral-950"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="truncate text-xs font-medium">
                Removed <span className="font-mono">{title}</span>
              </span>
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-white/15 px-2.5 py-1 text-xs font-medium transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:bg-black/10 dark:hover:bg-black/20"
              >
                <Undo2 className="h-3 w-3" />
                <span>Undo</span>
              </button>
            </div>

            {/* Draining undo countdown bar */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: undoDurationMs / 1000, ease: "linear" }}
              style={{ transformOrigin: "0% 50%" }}
              className="h-0.5 w-full bg-rose-500"
            />
          </motion.div>
        )}

        {state === "deleted" && (
          <motion.div
            key="deleted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-between rounded-xl border border-dashed border-neutral-300 px-4 py-3 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400"
          >
            <span>Permanently deleted</span>
            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex items-center gap-1 font-medium text-neutral-800 hover:text-rose-600 dark:text-neutral-200 dark:hover:text-rose-400"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Restore demo</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default DeleteWithUndoRow;
