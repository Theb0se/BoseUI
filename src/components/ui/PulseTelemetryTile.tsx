"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

type EffortZone = "Rest" | "Cardio" | "Peak";

const ZONES: Record<
  EffortZone,
  { bpm: number; label: string; range: string; color: string }
> = {
  Rest: { bpm: 64, label: "Zone 1 · Recovery", range: "55–72 BPM", color: "text-emerald-500" },
  Cardio: { bpm: 136, label: "Zone 3 · Aerobic", range: "128–148 BPM", color: "text-amber-500" },
  Peak: { bpm: 174, label: "Zone 5 · Threshold", range: "165–182 BPM", color: "text-rose-500" },
};

export interface PulseTelemetryTileProps {
  /** Initial effort zone preset. Default: "Rest" */
  defaultZone?: EffortZone;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function PulseTelemetryTile({
  defaultZone = "Rest",
  className,
}: PulseTelemetryTileProps) {
  const shouldReduceMotion = useReducedMotion();
  const [zone, setZone] = useState<EffortZone>(defaultZone);
  const data = ZONES[zone];
  const durationSec = 60 / data.bpm;

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Metric */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              <motion.span
                animate={shouldReduceMotion ? {} : { scale: [1, 1.25, 1] }}
                transition={{ duration: durationSec, repeat: Infinity }}
                className="inline-flex text-rose-500"
              >
                <HeartPulse className="h-3.5 w-3.5" />
              </motion.span>
              <span>ECG TELEMETRY</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono text-3xl font-bold tracking-tight tabular-nums">
                {data.bpm}
              </span>
              <span className="font-mono text-xs text-rose-500 font-semibold">
                BPM
              </span>
            </div>
          </div>

          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            {data.range}
          </span>
        </div>

        {/* Live ECG Waveform */}
        <div className="relative mt-3.5 h-16 overflow-hidden rounded-xl border border-neutral-200/80 bg-neutral-100/80 px-2 py-2 dark:border-neutral-800 dark:bg-[#060708]">
          <svg
            viewBox="0 0 260 60"
            className="h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 34 H42 L50 26 L56 34 H72 L78 44 L86 8 L94 52 L100 34 H138 L146 26 L152 34 H170 L176 44 L184 8 L192 52 L198 34 H260"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-neutral-300 dark:text-neutral-800"
            />
            <motion.path
              d="M0 34 H42 L50 26 L56 34 H72 L78 44 L86 8 L94 52 L100 34 H138 L146 26 L152 34 H170 L176 44 L184 8 L192 52 L198 34 H260"
              stroke="#f43f5e"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={
                shouldReduceMotion
                  ? { pathLength: 1 }
                  : { pathLength: [0, 1] }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: Math.max(0.85, durationSec * 2),
                      repeat: Infinity,
                      ease: "linear",
                    }
              }
            />
          </svg>
        </div>

        <div className="mt-2.5 flex items-center justify-between font-mono text-[10px]">
          <span className={cn("font-semibold", data.color)}>{data.label}</span>
          <span className="text-neutral-400">60 Hz Lead I</span>
        </div>

        {/* Effort Zone Selector */}
        <div
          role="group"
          aria-label="Heart rate effort zone"
          className="mt-3 grid grid-cols-3 gap-1.5"
        >
          {(Object.keys(ZONES) as EffortZone[]).map((z) => {
            const active = zone === z;
            return (
              <button
                key={z}
                type="button"
                aria-pressed={active}
                onClick={() => setZone(z)}
                className={cn(
                  "rounded-lg border py-1.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                  active
                    ? "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    : "border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                )}
              >
                {z}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default PulseTelemetryTile;
