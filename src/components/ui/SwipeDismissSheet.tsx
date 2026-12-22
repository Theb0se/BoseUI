"use client";

import React, { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SwipeDismissSheetProps {
  /** Label on the button that opens the sheet. Default: "Open sheet" */
  triggerLabel?: string;
  /** Title displayed inside the sheet header. Default: "Export settings" */
  title?: string;
  /** Optional content rendered inside the sheet body. */
  children?: React.ReactNode;
  className?: string;
}

export function SwipeDismissSheet({
  triggerLabel = "Open sheet",
  title = "Export settings",
  children,
  className,
}: SwipeDismissSheetProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const y = useMotionValue(0);
  const backdropOpacity = useTransform(y, [0, 260], [1, 0]);

  useEffect(() => {
    if (!open) return;
    y.set(0);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, y]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 95 || info.velocity.y > 420) {
      setOpen(false);
    } else {
      y.set(0);
    }
  };

  return (
    <div className={cn("inline-flex", className)}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-900 shadow-xs transition-colors hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:text-neutral-100 dark:hover:border-neutral-700"
      >
        {triggerLabel}
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            {/* Backdrop */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ opacity: backdropOpacity }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            />

            {/* Draggable sheet */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              drag={shouldReduceMotion ? false : "y"}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.08, bottom: 0.7 }}
              style={{ y }}
              onDragEnd={handleDragEnd}
              initial={shouldReduceMotion ? { opacity: 0 } : { y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { y: "100%" }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.12 }
                  : { type: "spring", stiffness: 360, damping: 34 }
              }
              className="relative z-10 w-full max-w-lg rounded-t-2xl border border-b-0 border-neutral-200 bg-white p-5 pb-8 shadow-2xl dark:border-neutral-800 dark:bg-[#0d0d0f]"
            >
              {/* Drag handle */}
              <div
                aria-hidden="true"
                className="mx-auto mb-4 h-1.5 w-10 cursor-grab rounded-full bg-neutral-300 active:cursor-grabbing dark:bg-neutral-700"
              />

              <div className="flex items-center justify-between gap-4 border-b border-neutral-100 pb-3 dark:border-neutral-800/80">
                <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                  {title}
                </h3>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close sheet"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm text-neutral-600 dark:text-neutral-400">
                {children ?? (
                  <>
                    <p>
                      Drag down on the sheet (or press Escape) to dismiss. Backdrop opacity tracks drag distance live.
                    </p>
                    <div className="flex items-center justify-between rounded-lg border border-neutral-200 px-3 py-2.5 text-xs dark:border-neutral-800">
                      <span className="font-medium text-neutral-900 dark:text-neutral-100">Format</span>
                      <span className="font-mono">TypeScript (.tsx)</span>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SwipeDismissSheet;
