"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Highlighter, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FloatingSelectionToolbarProps {
  /** Selectable prose content rendered inside the container. */
  children?: React.ReactNode;
  /** Optional callback fired when an action button is clicked. */
  onAction?: (action: "copy" | "quote" | "highlight", text: string) => void;
  className?: string;
}

const DEFAULT_TEXT =
  "Select any phrase in this paragraph to reveal the floating toolbar. It measures the active DOM range, positions itself cleanly above the highlight, and settles into place with a short spring.";

export function FloatingSelectionToolbar({
  children,
  onAction,
  className,
}: FloatingSelectionToolbarProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const [toolbar, setToolbar] = useState<{ x: number; y: number; text: string } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const updateSelection = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      setToolbar(null);
      return;
    }

    const text = sel.toString().trim();
    if (!text) {
      setToolbar(null);
      return;
    }

    const range = sel.getRangeAt(0);
    if (!container.contains(range.commonAncestorContainer)) {
      setToolbar(null);
      return;
    }

    const rect = range.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const centerX = rect.left - containerRect.left + rect.width / 2;
    const clampedX = Math.min(Math.max(centerX, 96), containerRect.width - 96);
    const topY = rect.top - containerRect.top - 48;

    setToolbar({ x: clampedX, y: Math.max(8, topY), text });
  }, []);

  useEffect(() => {
    const handleSelectionChange = () => updateSelection();
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => document.removeEventListener("selectionchange", handleSelectionChange);
  }, [updateSelection]);

  const runAction = async (action: "copy" | "quote" | "highlight") => {
    if (!toolbar) return;
    if (action === "copy" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(toolbar.text);
      } catch {
        // Ignore clipboard denial in restricted contexts
      }
    }
    onAction?.(action, toolbar.text);
    setFeedback(
      action === "copy" ? "Copied" : action === "quote" ? "Quoted" : "Highlighted"
    );
    setTimeout(() => setFeedback(null), 1400);
  };

  return (
    <div
      ref={containerRef}
      onMouseUp={updateSelection}
      onKeyUp={updateSelection}
      className={cn(
        "relative w-full max-w-lg rounded-xl border border-neutral-200 bg-white p-6 pt-12 text-sm leading-relaxed text-neutral-800 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:text-neutral-200",
        className
      )}
    >
      <AnimatePresence>
        {toolbar && (
          <motion.div
            role="toolbar"
            aria-label="Selection actions"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.94 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.08 }
                : { type: "spring", stiffness: 460, damping: 32 }
            }
            style={{ left: toolbar.x, top: toolbar.y }}
            onMouseDown={(e) => e.preventDefault()}
            className="absolute z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border border-neutral-800 bg-neutral-950 p-1 text-white shadow-lg dark:border-neutral-200 dark:bg-white dark:text-neutral-950"
          >
            {feedback ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-400 dark:text-emerald-600">
                <Check className="h-3.5 w-3.5" />
                {feedback}
              </span>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => runAction("copy")}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-black/10"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => runAction("quote")}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-black/10"
                >
                  <Quote className="h-3.5 w-3.5" />
                  <span>Quote</span>
                </button>
                <button
                  type="button"
                  onClick={() => runAction("highlight")}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-black/10"
                >
                  <Highlighter className="h-3.5 w-3.5" />
                  <span>Mark</span>
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="select-text">{children ?? <p>{DEFAULT_TEXT}</p>}</div>
    </div>
  );
}

export default FloatingSelectionToolbar;
