"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MoonStar } from "lucide-react";
import { cn } from "@/lib/utils";

type SleepStageKey = "Deep" | "REM" | "Light";

const STAGES: { key: SleepStageKey; duration: string; pct: number; color: string; bar: string }[] = [
  { key: "Deep", duration: "1h 52m", pct: 24, color: "text-indigo-500", bar: "bg-indigo-500" },
  { key: "REM", duration: "2h 08m", pct: 28, color: "text-violet-500", bar: "bg-violet-500" },
  { key: "Light", duration: "3h 40m", pct: 48, color: "text-sky-500", bar: "bg-sky-500" },
];

export interface CircadianSleepGaugeProps {
  /** Sleep quality score (0-100). Default: 88 */
  score?: number;
  /** Total sleep duration label. Default: "7h 40m" */
  totalDuration?: string;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function CircadianSleepGauge({
  score = 88,
  totalDuration = "7h 40m",
  className,
}: CircadianSleepGaugeProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedStage, setSelectedStage] = useState<SleepStageKey>("Deep");

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.min(100, Math.max(0, score));
  const strokeDashoffset = circumference * (1 - clampedScore / 100);
  const activeStage = STAGES.find((s) => s.key === selectedStage) ?? STAGES[0];

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Header */}
        <div className="flex items-center justify-between font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
            <MoonStar className="h-3.5 w-3.5 text-indigo-500" />
            <span>CIRCADIAN INDEX</span>
          </span>
          <span className="tabular-nums">{totalDuration}</span>
        </div>

        {/* Ring + Readout */}
        <div className="mt-3 flex items-center gap-4">
          <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
            <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-neutral-200 dark:text-neutral-800"
              />
              <motion.circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#6366f1"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 120, damping: 20 }
                }
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono text-2xl font-bold tabular-nums">
                {clampedScore}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-400">
                SCORE
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
              Active Stage
            </p>
            <p className={cn("text-sm font-semibold", activeStage.color)}>
              {activeStage.key} Sleep
            </p>
            <p className="font-mono text-xs font-semibold tabular-nums text-neutral-700 dark:text-neutral-300">
              {activeStage.duration} ({activeStage.pct}%)
            </p>
          </div>
        </div>

        {/* Multi-Stage Distribution Bar */}
        <div className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
          {STAGES.map((stage) => (
            <div
              key={stage.key}
              style={{ width: `${stage.pct}%` }}
              className={cn(
                "h-full transition-opacity",
                stage.bar,
                selectedStage === stage.key ? "opacity-100" : "opacity-45"
              )}
            />
          ))}
        </div>

        {/* Stage Chips */}
        <div
          role="group"
          aria-label="Sleep stage breakdown"
          className="mt-3 grid grid-cols-3 gap-1.5"
        >
          {STAGES.map((stage) => {
            const active = selectedStage === stage.key;
            return (
              <button
                key={stage.key}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedStage(stage.key)}
                className={cn(
                  "rounded-lg border py-1.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
                  active
                    ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : "border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                )}
              >
                {stage.key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CircadianSleepGauge;
