"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Car, MapPinned, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export type DispatchStage = "Dispatched" | "Approaching" | "At Curb";

export interface TransitDispatchTileProps {
  vehicleModel?: string;
  plateNumber?: string;
  driverName?: string;
  pickupSpot?: string;
  initialStage?: DispatchStage;
  className?: string;
}

const STAGES: {
  stage: DispatchStage;
  eta: string;
  progress: number;
  detail: string;
}[] = [
  {
    stage: "Dispatched",
    eta: "6 min",
    progress: 0.3,
    detail: "1.9 km away on Market St",
  },
  {
    stage: "Approaching",
    eta: "2 min",
    progress: 0.72,
    detail: "Turning onto Howard St",
  },
  {
    stage: "At Curb",
    eta: "Now",
    progress: 1,
    detail: "Hazards active near entrance",
  },
];

export function TransitDispatchTile({
  vehicleModel = "Polestar 2 · Obsidian",
  plateNumber = "8XLP-409",
  driverName = "M. Alvarez",
  pickupSpot = "North Terminal Curb B",
  initialStage = "Approaching",
  className = "",
}: TransitDispatchTileProps) {
  const shouldReduceMotion = useReducedMotion();
  const initialIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.stage === initialStage)
  );
  const [stageIndex, setStageIndex] = useState(initialIdx);
  const current = STAGES[stageIndex];

  const badgeTone =
    current.stage === "At Curb"
      ? "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300 dark:border-emerald-400/30"
      : current.stage === "Approaching"
      ? "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300 dark:border-amber-400/30"
      : "bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300 dark:border-sky-400/30";

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top stage & plate */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeTone}`}
          >
            <Car className="h-3 w-3" />
            {current.stage}
          </span>
          <span className="rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
            {plateNumber}
          </span>
        </div>

        {/* ETA hero row */}
        <div className="mt-4 flex items-end justify-between gap-2">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Pickup ETA
            </div>
            <div className="mt-0.5 font-mono text-3xl font-bold tracking-tight tabular-nums">
              {current.eta}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
              {vehicleModel}
            </div>
            <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              <ShieldCheck className="h-3 w-3 text-emerald-500" />
              {driverName}
            </div>
          </div>
        </div>

        {/* Progress track */}
        <div className="mt-4">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <motion.div
              className={`h-full rounded-full ${
                current.stage === "At Curb"
                  ? "bg-emerald-500"
                  : current.stage === "Approaching"
                  ? "bg-amber-500"
                  : "bg-sky-500"
              }`}
              initial={false}
              animate={{ width: `${current.progress * 100}%` }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 180, damping: 24 }
              }
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
            <span className="truncate">{current.detail}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-neutral-700 dark:text-neutral-300">
              <MapPinned className="h-3 w-3" />
              {pickupSpot.split(" ")[0]}
            </span>
          </div>
        </div>

        {/* Pickup destination box */}
        <div className="mt-3 rounded-lg border border-neutral-200/80 bg-neutral-100/70 px-3 py-2 text-xs text-neutral-700 dark:border-neutral-800/80 dark:bg-neutral-900/70 dark:text-neutral-300">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Zone:{" "}
          </span>
          {pickupSpot}
        </div>

        {/* Interactive dispatch stage controls */}
        <div
          className="mt-3 grid grid-cols-3 gap-1"
          role="group"
          aria-label="Simulate dispatch stage"
        >
          {STAGES.map((item, idx) => {
            const active = idx === stageIndex;
            return (
              <button
                key={item.stage}
                type="button"
                onClick={() => setStageIndex(idx)}
                aria-pressed={active}
                className={`rounded-md px-2 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  active
                    ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                }`}
              >
                {item.stage}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
export default TransitDispatchTile;
