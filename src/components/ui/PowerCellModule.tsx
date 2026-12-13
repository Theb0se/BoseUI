"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Zap, Leaf, BatteryCharging } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PowerCellModuleProps {
  /** Initial battery charge percentage (0-100). Default: 78 */
  initialLevel?: number;
  /** Initial charging state. Default: true */
  defaultCharging?: boolean;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function PowerCellModule({
  initialLevel = 78,
  defaultCharging = true,
  className,
}: PowerCellModuleProps) {
  const shouldReduceMotion = useReducedMotion();
  const [level, setLevel] = useState(
    Math.min(100, Math.max(5, initialLevel))
  );
  const [charging, setCharging] = useState(defaultCharging);
  const [ecoMode, setEcoMode] = useState(false);

  const segments = 20;
  const filledSegments = Math.round((level / 100) * segments);
  const etaHours = charging
    ? `${Math.max(8, Math.round((100 - level) * 1.1))}m to full`
    : ecoMode
      ? `${(level * 0.14).toFixed(1)}h left`
      : `${(level * 0.09).toFixed(1)}h left`;

  const accentBar = charging
    ? "bg-emerald-500 dark:bg-emerald-400"
    : ecoMode
      ? "bg-amber-500 dark:bg-amber-400"
      : level <= 20
        ? "bg-rose-500 dark:bg-rose-400"
        : "bg-cyan-500 dark:bg-cyan-400";

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              <BatteryCharging className="h-3.5 w-3.5 text-emerald-500" />
              <span>LI-ION CELL 01</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-3xl font-bold tracking-tight tabular-nums">
                {level}%
              </span>
              <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                {etaHours}
              </span>
            </div>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium",
              charging
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : ecoMode
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                  : "border-neutral-200 bg-neutral-100 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                charging
                  ? "bg-emerald-500"
                  : ecoMode
                    ? "bg-amber-500"
                    : "bg-neutral-400"
              )}
            />
            {charging ? "CHG" : ecoMode ? "ECO" : "IDLE"}
          </span>
        </div>

        {/* 20-Segment Calibrated Energy Bar */}
        <div
          role="meter"
          aria-label="Battery charge level"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={level}
          className="mt-4 grid grid-cols-20 gap-1 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-2 dark:border-neutral-800 dark:bg-[#060708]"
          style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }}
        >
          {Array.from({ length: segments }).map((_, i) => {
            const active = i < filledSegments;
            return (
              <motion.span
                key={i}
                initial={false}
                animate={{
                  opacity: active ? 1 : 0.25,
                  scaleY: active ? 1 : 0.8,
                }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0.05 }
                    : { type: "spring", stiffness: 420, damping: 28, delay: i * 0.008 }
                }
                className={cn(
                  "h-5 rounded-[2px] transition-colors",
                  active
                    ? accentBar
                    : "bg-neutral-300 dark:bg-neutral-700"
                )}
              />
            );
          })}
        </div>

        {/* Charge Level Slider */}
        <div className="mt-3 flex items-center gap-2.5">
          <span className="font-mono text-[10px] text-neutral-400">CELL</span>
          <input
            type="range"
            min={5}
            max={100}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            aria-label="Adjust simulated battery level"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-emerald-500 dark:bg-neutral-800"
          />
        </div>

        {/* Hardware Mode Switches */}
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={charging}
            onClick={() => setCharging((c) => !c)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
              charging
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
            )}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Charging</span>
          </button>

          <button
            type="button"
            aria-pressed={ecoMode}
            onClick={() => setEcoMode((e) => !e)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500",
              ecoMode
                ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
            )}
          >
            <Leaf className="h-3.5 w-3.5" />
            <span>Eco Mode</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default PowerCellModule;
