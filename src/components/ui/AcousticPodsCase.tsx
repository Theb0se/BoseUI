"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Headphones, Volume2, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

type AncMode = "ANC" | "Ambient" | "Off";

export interface AcousticPodsCaseProps {
  /** Left earbud charge percentage. Default: 92 */
  leftCharge?: number;
  /** Right earbud charge percentage. Default: 88 */
  rightCharge?: number;
  /** Charging case battery percentage. Default: 64 */
  caseCharge?: number;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function AcousticPodsCase({
  leftCharge = 92,
  rightCharge = 88,
  caseCharge = 64,
  className,
}: AcousticPodsCaseProps) {
  const shouldReduceMotion = useReducedMotion();
  const [ancMode, setAncMode] = useState<AncMode>("ANC");
  const [caseOpen, setCaseOpen] = useState(true);

  const cells = [
    { label: "L POD", pct: leftCharge },
    { label: "R POD", pct: rightCharge },
    { label: "CASE", pct: caseCharge },
  ];

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <motion.div
              animate={shouldReduceMotion ? {} : { y: caseOpen ? -2 : 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-100 text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
            >
              <Headphones className="h-4 w-4" />
            </motion.div>
            <div>
              <p className="text-xs font-semibold tracking-tight">
                Acoustic Pods Pro
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                {caseOpen ? "Lid Open · Paired" : "Docked · Charging"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCaseOpen((o) => !o)}
            aria-pressed={caseOpen}
            className="rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[10px] font-medium text-neutral-700 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {caseOpen ? "Dock" : "Open"}
          </button>
        </div>

        {/* 3-Cell Battery Telemetry */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {cells.map((cell) => (
            <div
              key={cell.label}
              className="rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-2.5 dark:border-neutral-800 dark:bg-[#060708]"
            >
              <div className="flex items-center justify-between font-mono text-[9px] text-neutral-500 dark:text-neutral-400">
                <span>{cell.label}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </div>
              <p className="mt-1 font-mono text-base font-bold tabular-nums">
                {cell.pct}%
              </p>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <motion.div
                  initial={false}
                  animate={{ width: `${Math.min(100, Math.max(0, cell.pct))}%` }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0.05 }
                      : { type: "spring", stiffness: 320, damping: 28 }
                  }
                  className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Acoustic Isolation Tabs */}
        <div
          role="tablist"
          aria-label="Noise control mode"
          className="mt-3.5 grid grid-cols-3 gap-1 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-900/70"
        >
          {(["ANC", "Ambient", "Off"] as AncMode[]).map((mode) => {
            const active = ancMode === mode;
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setAncMode(mode)}
                className={cn(
                  "relative inline-flex items-center justify-center gap-1 rounded-lg py-1.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
                  active
                    ? "text-neutral-950 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="acoustic-pods-anc-pill"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 480, damping: 34 }
                    }
                    className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-neutral-800"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1">
                  {mode === "ANC" && <Shield className="h-3 w-3" />}
                  {mode === "Ambient" && <Volume2 className="h-3 w-3" />}
                  {mode}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AcousticPodsCase;
