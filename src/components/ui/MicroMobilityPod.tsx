"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Lock, Unlock, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";

type DriveMode = "Eco" | "Drive" | "Sport";

const DRIVE_MODES: Record<DriveMode, { rangeKm: number; topKmh: number }> = {
  Eco: { rangeKm: 42, topKmh: 20 },
  Drive: { rangeKm: 34, topKmh: 25 },
  Sport: { rangeKm: 24, topKmh: 32 },
};

export interface MicroMobilityPodProps {
  /** Vehicle model label. Default: "Bose S1 Glide" */
  modelName?: string;
  /** Battery level percentage (0-100). Default: 82 */
  batteryPct?: number;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function MicroMobilityPod({
  modelName = "Bose S1 Glide",
  batteryPct = 82,
  className,
}: MicroMobilityPodProps) {
  const shouldReduceMotion = useReducedMotion();
  const [locked, setLocked] = useState(false);
  const [driveMode, setDriveMode] = useState<DriveMode>("Drive");

  const stats = DRIVE_MODES[driveMode];
  const effectiveRange = Math.round((stats.rangeKm * batteryPct) / 100);

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Vehicle Bar */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              EV TELEMETRY
            </p>
            <p className="mt-0.5 text-sm font-semibold tracking-tight">
              {modelName}
            </p>
          </div>

          <button
            type="button"
            aria-pressed={locked}
            onClick={() => setLocked((l) => !l)}
            className={cn(
              "inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
              locked
                ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            )}
          >
            {locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
            <span>{locked ? "Locked" : "Ready"}</span>
          </button>
        </div>

        {/* Range & Speed Readouts */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-3 dark:border-neutral-800 dark:bg-[#060708]">
            <span className="font-mono text-[9px] text-neutral-400">EST. RANGE</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
              {effectiveRange}
              <span className="ml-1 text-xs font-medium text-neutral-500">km</span>
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-3 dark:border-neutral-800 dark:bg-[#060708]">
            <span className="inline-flex items-center gap-1 font-mono text-[9px] text-neutral-400">
              <Gauge className="h-3 w-3" />
              TOP LIMIT
            </span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
              {stats.topKmh}
              <span className="ml-1 text-xs font-medium text-neutral-500">km/h</span>
            </p>
          </div>
        </div>

        {/* Battery Bar */}
        <div className="mt-3 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <motion.div
              initial={false}
              animate={{ width: `${Math.min(100, Math.max(0, batteryPct))}%` }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.05 }
                  : { type: "spring", stiffness: 260, damping: 24 }
              }
              className="h-full rounded-full bg-emerald-500"
            />
          </div>
          <span className="font-mono text-[10px] font-semibold tabular-nums text-neutral-600 dark:text-neutral-300">
            {batteryPct}%
          </span>
        </div>

        {/* Ride Mode Selector */}
        <div
          role="group"
          aria-label="Scooter drive mode"
          className="mt-3.5 grid grid-cols-3 gap-1.5"
        >
          {(Object.keys(DRIVE_MODES) as DriveMode[]).map((m) => {
            const active = driveMode === m;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={active}
                onClick={() => setDriveMode(m)}
                className={cn(
                  "rounded-lg border py-1.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
                  active
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                    : "border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                )}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default MicroMobilityPod;
