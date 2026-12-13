"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";
import { cn } from "@/lib/utils";

type TimerMode = "focus" | "short" | "long";

const MODE_CONFIG: Record<TimerMode, { label: string; seconds: number; accent: string }> = {
  focus: { label: "Focus", seconds: 25 * 60, accent: "#f43f5e" },
  short: { label: "Short", seconds: 5 * 60, accent: "#10b981" },
  long: { label: "Long", seconds: 15 * 60, accent: "#0ea5e9" },
};

export interface DeepWorkTimerProps {
  /** Initial timer mode. Default: "focus" */
  defaultMode?: TimerMode;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function DeepWorkTimer({
  defaultMode = "focus",
  className,
}: DeepWorkTimerProps) {
  const shouldReduceMotion = useReducedMotion();
  const [mode, setMode] = useState<TimerMode>(defaultMode);
  const [remaining, setRemaining] = useState(MODE_CONFIG[defaultMode].seconds);
  const [running, setRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(2);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === "focus") {
            setCompletedSessions((s) => (s + 1) % 5);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode]);

  const selectMode = (next: TimerMode) => {
    setMode(next);
    setRemaining(MODE_CONFIG[next].seconds);
    setRunning(false);
  };

  const total = MODE_CONFIG[mode].seconds;
  const progress = total > 0 ? remaining / total : 0;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference * (1 - progress);

  const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="flex flex-col items-center rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="Timer session mode"
          className="grid w-full grid-cols-3 gap-1 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-900/70"
        >
          {(["focus", "short", "long"] as TimerMode[]).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectMode(m)}
                className={cn(
                  "relative rounded-lg py-1 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                  active
                    ? "text-neutral-950 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="deep-work-timer-tab"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 480, damping: 34 }
                    }
                    className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-neutral-800"
                  />
                )}
                <span className="relative z-10">{MODE_CONFIG[m].label}</span>
              </button>
            );
          })}
        </div>

        {/* Rotary Dial Countdown */}
        <div className="relative my-4 flex h-36 w-36 items-center justify-center">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-neutral-200 dark:text-neutral-800"
            />
            <motion.circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={MODE_CONFIG[mode].accent}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: dashoffset }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 180, damping: 24 }
              }
            />
          </svg>

          <div className="absolute flex flex-col items-center">
            <span className="font-mono text-2xl font-bold tracking-tight tabular-nums">
              {mins}:{secs}
            </span>
            <div className="mt-1.5 flex items-center gap-1" aria-label={`${completedSessions} of 4 cycles complete`}>
              {Array.from({ length: 4 }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-colors",
                    i < completedSessions
                      ? "bg-rose-500"
                      : "bg-neutral-300 dark:bg-neutral-700"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex w-full items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemaining(MODE_CONFIG[mode].seconds);
            }}
            aria-label="Reset timer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            aria-pressed={running}
            onClick={() => setRunning((r) => !r)}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-neutral-900 bg-neutral-900 font-mono text-xs font-semibold text-white transition-colors hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            {running ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Start</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (mode === "focus") {
                setCompletedSessions((s) => (s + 1) % 5);
                selectMode("short");
              } else {
                selectMode("focus");
              }
            }}
            aria-label="Skip to next session"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeepWorkTimer;
