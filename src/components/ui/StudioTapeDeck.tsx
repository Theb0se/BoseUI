"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mic, Square, Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StudioTapeDeckProps {
  /** Track label displayed on the deck. Default: "TAKE_04.WAV" */
  trackLabel?: string;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

const BAR_COUNT = 22;

export function StudioTapeDeck({
  trackLabel = "TAKE_04.WAV",
  className,
}: StudioTapeDeckProps) {
  const shouldReduceMotion = useReducedMotion();
  const [status, setStatus] = useState<"idle" | "recording" | "paused">("recording");
  const [elapsedMs, setElapsedMs] = useState(14200);
  const [levels, setLevels] = useState<number[]>(() =>
    Array.from({ length: BAR_COUNT }, (_, i) => 0.25 + ((i * 7) % 10) * 0.06)
  );

  useEffect(() => {
    if (status !== "recording") return;
    const timer = setInterval(() => {
      setElapsedMs((ms) => ms + 100);
      setLevels((prev) =>
        prev.map((_, idx) => {
          const wave = Math.abs(Math.sin(Date.now() * 0.006 + idx * 0.55));
          return Math.min(1, Math.max(0.14, 0.2 + wave * 0.78));
        })
      );
    }, 100);
    return () => clearInterval(timer);
  }, [status]);

  const totalSec = Math.floor(elapsedMs / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  const tenths = String(Math.floor((elapsedMs % 1000) / 100));

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Status & Elapsed Counter */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "h-2 w-2 rounded-full transition-colors",
                status === "recording"
                  ? "animate-pulse bg-rose-500"
                  : status === "paused"
                    ? "bg-amber-400"
                    : "bg-neutral-400"
              )}
            />
            <span className="font-mono text-[10px] font-semibold tracking-wider text-neutral-500 dark:text-neutral-400">
              {trackLabel}
            </span>
          </div>

          <span className="font-mono text-sm font-bold tabular-nums tracking-tight">
            {mins}:{secs}.{tenths}
          </span>
        </div>

        {/* 22-Bar Acoustic Level Meter */}
        <div
          aria-hidden="true"
          className="mt-4 flex h-16 items-end justify-between gap-1 rounded-xl border border-neutral-200/80 bg-neutral-100/80 px-3 py-2.5 dark:border-neutral-800 dark:bg-[#060708]"
        >
          {levels.map((lvl, idx) => {
            const heightPct =
              status === "idle"
                ? 15
                : shouldReduceMotion
                  ? 48
                  : Math.round(lvl * 100);
            return (
              <motion.span
                key={idx}
                animate={{ height: `${heightPct}%` }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0.05 }
                    : { type: "spring", stiffness: 360, damping: 24 }
                }
                className={cn(
                  "w-1.5 rounded-full transition-colors",
                  status === "recording"
                    ? idx > 16
                      ? "bg-rose-500"
                      : "bg-neutral-800 dark:bg-neutral-200"
                    : "bg-neutral-400 dark:bg-neutral-600"
                )}
              />
            );
          })}
        </div>

        {/* Transport Controls */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setStatus((s) => (s === "recording" ? "paused" : "recording"))
              }
              aria-label={status === "recording" ? "Pause recording" : "Resume recording"}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                status === "recording"
                  ? "border-rose-500/40 bg-rose-500 text-white"
                  : "border-neutral-200 bg-neutral-100 text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
              )}
            >
              {status === "recording" ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Rec</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setStatus("idle")}
              aria-label="Stop recording"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setElapsedMs(0);
              setStatus("idle");
            }}
            aria-label="Reset tape counter"
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-[10px] font-medium text-neutral-600 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
          <span className="inline-flex items-center gap-1">
            <Mic className="h-3 w-3" />
            <span>48kHz / 24-bit</span>
          </span>
          <span>{status.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
}

export default StudioTapeDeck;
