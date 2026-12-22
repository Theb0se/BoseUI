"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AudioSnippetCardProps {
  title?: string;
  subtitle?: string;
  duration?: string;
  className?: string;
}

const BARS = [0.4, 0.9, 0.6, 1, 0.5, 0.8];

export function AudioSnippetCard({
  title = "Episode 14 · Motion Craft",
  subtitle = "Building accessible spring physics",
  duration = "04:12",
  className,
}: AudioSnippetCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [playing, setPlaying] = useState(false);

  return (
    <article className={cn("flex w-full max-w-md items-center gap-3.5 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#0d0d0f]", className)}>
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? "Pause audio" : "Play audio"}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:bg-white dark:text-neutral-950"
      >
        {playing ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4 translate-x-px" />
        )}
      </button>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-neutral-950 dark:text-white">{title}</h3>
        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">{subtitle}</p>
      </div>

      {/* Animated equalizer bars */}
      <div className="flex h-6 items-end gap-0.5" aria-hidden="true">
        {BARS.map((peak, i) => (
          <motion.span
            key={i}
            animate={
              playing && !shouldReduceMotion
                ? { scaleY: [0.3, peak, 0.35] }
                : { scaleY: 0.3 }
            }
            transition={
              playing && !shouldReduceMotion
                ? { repeat: Infinity, duration: 0.7 + i * 0.1, ease: "easeInOut" }
                : { duration: 0.15 }
            }
            style={{ transformOrigin: "50% 100%" }}
            className={cn(
              "h-5 w-1 rounded-full",
              playing ? "bg-rose-500" : "bg-neutral-300 dark:bg-neutral-700"
            )}
          />
        ))}
      </div>

      <span className="shrink-0 font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
        {duration}
      </span>
    </article>
  );
}

export default AudioSnippetCard;
