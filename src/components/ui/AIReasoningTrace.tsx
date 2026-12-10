"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronDown, Check, Copy, RotateCcw } from "lucide-react";
import { cn, copyToClipboard } from "@/lib/utils";

export interface ReasoningStep {
  id: string;
  label: string;
  detail?: string;
}

export interface AIReasoningTraceProps {
  /** Ordered list of reasoning steps to stream through. */
  steps?: ReasoningStep[];
  /** Milliseconds between each simulated step during streaming. */
  stepIntervalMs?: number;
  /** Initial expanded state. */
  defaultOpen?: boolean;
  /** Automatically collapse the trace shortly after all steps complete. */
  autoCollapse?: boolean;
  /** Additional Tailwind CSS classes for the container. */
  className?: string;
}

const DEFAULT_STEPS: ReasoningStep[] = [
  {
    id: "s1",
    label: "Parsing registry schema and component exports",
    detail: "Matched 4 props and 2 accessibility attributes",
  },
  {
    id: "s2",
    label: "Checking reduced-motion and keyboard focus invariants",
    detail: "Verified aria-expanded and focus-visible rings",
  },
  {
    id: "s3",
    label: "Synthesizing TypeScript source with zero extra packages",
    detail: "Using Framer Motion layout projection",
  },
  {
    id: "s4",
    label: "Validating output against strict compiler checks",
    detail: "0 errors across 3 target files",
  },
];

/**
 * Collapsible AI reasoning trace timeline with rAF-throttled elapsed timer,
 * smooth Framer Motion height projection, copy action, and replay control.
 */
export function AIReasoningTrace({
  steps = DEFAULT_STEPS,
  stepIntervalMs = 650,
  defaultOpen = true,
  autoCollapse = false,
  className,
}: AIReasoningTraceProps) {
  const shouldReduceMotion = useReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [visibleCount, setVisibleCount] = useState(1);
  const [elapsedTenths, setElapsedTenths] = useState(0);
  const [copied, setCopied] = useState(false);
  const [runId, setRunId] = useState(0);

  const isDone = visibleCount >= steps.length;
  const progress = steps.length > 0 ? visibleCount / steps.length : 1;

  useEffect(() => {
    if (shouldReduceMotion || steps.length <= 1) {
      setVisibleCount(steps.length);
      setElapsedTenths(Math.round((steps.length * stepIntervalMs) / 100));
      return;
    }

    setVisibleCount(1);
    setElapsedTenths(0);
    if (defaultOpen) setOpen(true);

    const start = performance.now();
    let count = 1;
    let rafId = 0;
    let collapseTimer: ReturnType<typeof setTimeout> | null = null;

    const tickClock = () => {
      const tenths = Math.floor((performance.now() - start) / 100);
      setElapsedTenths((prev) => (prev === tenths ? prev : tenths));
      if (count < steps.length) {
        rafId = requestAnimationFrame(tickClock);
      }
    };
    rafId = requestAnimationFrame(tickClock);

    const stepTimer = setInterval(() => {
      count += 1;
      if (count >= steps.length) {
        clearInterval(stepTimer);
        cancelAnimationFrame(rafId);
        setVisibleCount(steps.length);
        setElapsedTenths(Math.round((performance.now() - start) / 100));
        if (autoCollapse) {
          collapseTimer = setTimeout(() => setOpen(false), 600);
        }
      } else {
        setVisibleCount(count);
      }
    }, stepIntervalMs);

    return () => {
      clearInterval(stepTimer);
      cancelAnimationFrame(rafId);
      if (collapseTimer) clearTimeout(collapseTimer);
    };
  }, [steps.length, stepIntervalMs, shouldReduceMotion, autoCollapse, defaultOpen, runId]);

  const formattedSeconds = (elapsedTenths / 10).toFixed(1);

  const handleCopy = async () => {
    const text = steps
      .slice(0, visibleCount)
      .map((s, i) => `${i + 1}. ${s.label}${s.detail ? ` — ${s.detail}` : ""}`)
      .join("\n");
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div
      className={cn(
        "w-full max-w-md overflow-hidden rounded-2xl border border-black/[0.08] bg-white text-neutral-900 dark:border-white/[0.08] dark:bg-neutral-950 dark:text-neutral-100",
        className
      )}
    >
      {/* Header Bar */}
      <div className="relative flex items-center justify-between gap-2 px-3.5 py-2.5">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-0.5 text-left text-xs font-medium transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50 dark:hover:text-white dark:focus-visible:ring-white/50"
        >
          {isDone ? (
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-black/10 bg-black/[0.04] text-neutral-900 dark:border-white/15 dark:bg-white/[0.08] dark:text-white">
              <Check className="h-2.5 w-2.5" />
            </span>
          ) : (
            <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
              {!shouldReduceMotion && (
                <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-neutral-400 opacity-55" />
              )}
              <span className="h-1.5 w-1.5 rounded-full bg-neutral-900 dark:bg-white" />
            </span>
          )}

          <span className="truncate">
            {isDone ? "Thought for " : "Thinking… "}
            <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
              {formattedSeconds}s
            </span>
          </span>

          <span className="ml-auto shrink-0 rounded-md border border-black/[0.08] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-neutral-500 dark:border-white/[0.08] dark:text-neutral-400">
            {isDone ? `${steps.length} steps` : `${visibleCount}/${steps.length}`}
          </span>

          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform duration-150",
              open && "rotate-180 text-neutral-700 dark:text-neutral-200"
            )}
          />
        </button>

        <div className="flex shrink-0 items-center gap-0.5 border-l border-black/[0.08] pl-2 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy reasoning trace"
            title="Copy trace"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-black/[0.05] hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50 dark:hover:bg-white/[0.06] dark:hover:text-white dark:focus-visible:ring-white/50"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-neutral-900 dark:text-white" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setRunId((r) => r + 1)}
            aria-label="Replay reasoning trace"
            title="Replay trace"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-black/[0.05] hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50 dark:hover:bg-white/[0.06] dark:hover:text-white dark:focus-visible:ring-white/50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Subtle Streaming Progress Hairline */}
        {!isDone && (
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{ scaleX: progress }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute inset-x-0 bottom-0 h-px origin-left bg-black/25 dark:bg-white/30"
          />
        )}
      </div>

      {/* Collapsible Timeline */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={shouldReduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-black/[0.08] bg-black/[0.015] dark:border-white/[0.08] dark:bg-white/[0.015]"
          >
            <ol className="space-y-3.5 px-4 py-4">
              {steps.slice(0, visibleCount).map((step, index) => {
                const isCurrent = !isDone && index === visibleCount - 1;
                return (
                  <motion.li
                    key={step.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
                    className="relative pl-5"
                  >
                    {index < visibleCount - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-[-16px] left-[5px] top-3 w-px bg-black/[0.08] dark:bg-white/[0.08]"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-[2px] top-1.5 h-[7px] w-[7px] rounded-full border transition-colors",
                        isCurrent
                          ? "border-neutral-950 bg-neutral-950 ring-2 ring-black/10 dark:border-white dark:bg-white dark:ring-white/15"
                          : "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-950"
                      )}
                    />
                    <p
                      className={cn(
                        "text-xs leading-snug",
                        isCurrent
                          ? "font-medium text-neutral-950 dark:text-white"
                          : "text-neutral-700 dark:text-neutral-300"
                      )}
                    >
                      {step.label}
                    </p>
                    {step.detail && (
                      <p className="mt-0.5 font-mono text-[10px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                        {step.detail}
                      </p>
                    )}
                  </motion.li>
                );
              })}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
