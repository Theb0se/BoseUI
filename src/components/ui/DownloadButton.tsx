"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Download } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DownloadButtonProps {
  label?: string;
  savedLabel?: string;
  durationMs?: number;
  onComplete?: () => void;
  className?: string;
}

type DownloadState = "idle" | "downloading" | "done";

export function DownloadButton({
  label = "Download",
  savedLabel = "Saved",
  durationMs = 1600,
  onComplete,
  className,
}: DownloadButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [state, setState] = useState<DownloadState>("idle");
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const startDownload = () => {
    if (state !== "idle") return;
    setState("downloading");
    setProgress(0);
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const next = Math.min(1, elapsed / durationMs);
      setProgress(Math.round(next * 100));

      if (next < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setState("done");
        onComplete?.();
        resetTimerRef.current = window.setTimeout(() => {
          setState("idle");
          setProgress(0);
        }, 1600);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <motion.button
      type="button"
      onClick={startDownload}
      whileTap={shouldReduceMotion || state !== "idle" ? undefined : { scale: 0.97 }}
      disabled={state === "downloading"}
      aria-live="polite"
      className={cn(
        "relative inline-flex h-10 min-w-[144px] items-center justify-center overflow-hidden rounded-lg border px-4 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 disabled:cursor-wait dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
        state === "done"
          ? "border-emerald-600 bg-emerald-600 text-white"
          : "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950",
        className
      )}
    >
      {state === "downloading" && (
        <motion.span
          aria-hidden="true"
          style={{
            transform: `scaleX(${progress / 100})`,
            transformOrigin: "left center",
          }}
          className="absolute inset-0 bg-emerald-500/35 transition-transform duration-75"
        />
      )}

      <span className="relative z-10 inline-flex items-center gap-2">
        <AnimatePresence mode="wait" initial={false}>
          {state === "idle" && (
            <motion.span
              key="idle"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="inline-flex items-center gap-2"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </motion.span>
          )}
          {state === "downloading" && (
            <motion.span
              key="downloading"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="inline-flex items-center gap-2 tabular-nums"
            >
              <span>Downloading…</span>
              <span>{progress}%</span>
            </motion.span>
          )}
          {state === "done" && (
            <motion.span
              key="done"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 460, damping: 24 }}
              className="inline-flex items-center gap-2"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {savedLabel}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}

export default DownloadButton;
