"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilmstripFrame {
  id: string;
  label: string;
  timestamp: string;
  caption: string;
  tone: string;
}

export interface FilmstripScrubberProps {
  frames?: FilmstripFrame[];
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  className?: string;
}

const DEFAULT_FRAMES: FilmstripFrame[] = [
  { id: "f1", label: "Frame 01", timestamp: "00:00.0", caption: "Initial resting state", tone: "from-neutral-900 to-neutral-700" },
  { id: "f2", label: "Frame 02", timestamp: "00:00.4", caption: "Pointer enters hit zone", tone: "from-zinc-800 to-zinc-600" },
  { id: "f3", label: "Frame 03", timestamp: "00:00.8", caption: "Spring acceleration peak", tone: "from-rose-600 to-rose-400" },
  { id: "f4", label: "Frame 04", timestamp: "00:01.2", caption: "Controlled overshoot", tone: "from-amber-600 to-amber-400" },
  { id: "f5", label: "Frame 05", timestamp: "00:01.6", caption: "Damped settle at target", tone: "from-emerald-600 to-emerald-400" },
];

export function FilmstripScrubber({
  frames = DEFAULT_FRAMES,
  defaultIndex = 0,
  onIndexChange,
  className,
}: FilmstripScrubberProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const windowId = useId();
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, defaultIndex), Math.max(0, frames.length - 1))
  );

  const activeFrame = frames[index] ?? frames[0];

  const select = (next: number) => {
    const clamped = Math.min(Math.max(0, next), Math.max(0, frames.length - 1));
    setIndex(clamped);
    onIndexChange?.(clamped);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      select(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      select(index + 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      select(0);
    } else if (e.key === "End") {
      e.preventDefault();
      select(frames.length - 1);
    }
  };

  return (
    <div
      className={cn("w-full max-w-lg space-y-3", className)}
      onKeyDown={handleKeyDown}
    >
      {/* Active frame preview */}
      <div className="relative h-44 w-full overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
        <AnimatePresence mode="wait" initial={false}>
          {activeFrame && (
            <motion.div
              key={activeFrame.id}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "flex h-full w-full flex-col justify-between bg-gradient-to-br p-5 text-white",
                activeFrame.tone
              )}
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-white/80">
                <span>{activeFrame.label}</span>
                <span className="tabular-nums">{activeFrame.timestamp}</span>
              </div>
              <p className="text-base font-medium tracking-tight">{activeFrame.caption}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute bottom-3 right-3 flex items-center gap-1">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => select(index - 1)}
            aria-label="Previous frame"
            className="flex h-7 w-7 items-center justify-center rounded-md bg-black/45 text-white transition-colors hover:bg-black/65 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={index === frames.length - 1}
            onClick={() => select(index + 1)}
            aria-label="Next frame"
            className="flex h-7 w-7 items-center justify-center rounded-md bg-black/45 text-white transition-colors hover:bg-black/65 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filmstrip scrubber rail */}
      <div
        role="tablist"
        aria-label="Frame scrubber"
        className="grid grid-cols-5 gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-2 dark:border-neutral-800 dark:bg-[#0d0d0f]"
      >
        {frames.map((frame, i) => {
          const active = i === index;
          return (
            <button
              key={frame.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`${frame.label} at ${frame.timestamp}`}
              onClick={() => select(i)}
              className="group relative h-12 overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <div
                className={cn(
                  "h-full w-full bg-gradient-to-br transition-opacity",
                  frame.tone,
                  active ? "opacity-100" : "opacity-55 group-hover:opacity-85"
                )}
              />
              {active && (
                <motion.span
                  layoutId={`filmstrip-active-${windowId}`}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 460, damping: 32 }
                  }
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-lg border-2 border-neutral-950 dark:border-white"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default FilmstripScrubber;
