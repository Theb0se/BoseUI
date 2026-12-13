"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Flashlight, Power } from "lucide-react";
import { cn } from "@/lib/utils";

const BEAM_STEPS = [
  { level: 0, label: "OFF", lumens: "0 lm" },
  { level: 1, label: "LOW", lumens: "120 lm" },
  { level: 2, label: "MED", lumens: "480 lm" },
  { level: 3, label: "TURBO", lumens: "1,100 lm" },
] as const;

export interface LumenBeamControlProps {
  /** Initial brightness step (0-3). Default: 2 */
  defaultLevel?: 0 | 1 | 2 | 3;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function LumenBeamControl({
  defaultLevel = 2,
  className,
}: LumenBeamControlProps) {
  const shouldReduceMotion = useReducedMotion();
  const [level, setLevel] = useState<number>(defaultLevel);
  const current = BEAM_STEPS[level] ?? BEAM_STEPS[0];
  const isOn = level > 0;

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="relative overflow-hidden rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Ambient Volumetric Cone */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: isOn ? level * 0.14 : 0 }}
          transition={shouldReduceMotion ? { duration: 0.05 } : { duration: 0.25 }}
          className="pointer-events-none absolute -top-12 right-4 h-36 w-36 rounded-full bg-amber-400 blur-2xl"
        />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                isOn
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300"
                  : "border-neutral-200 bg-neutral-100 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
              )}
            >
              <Flashlight className="h-4 w-4" />
            </div>

            <div>
              <p className="text-xs font-semibold tracking-tight">Lumen Emitter</p>
              <p className="mt-0.5 font-mono text-[10px] tabular-nums text-neutral-500 dark:text-neutral-400">
                {current.label} · {current.lumens}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-pressed={isOn}
            aria-label={isOn ? "Turn emitter off" : "Turn emitter on"}
            onClick={() => setLevel((l) => (l > 0 ? 0 : 2))}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500",
              isOn
                ? "border-amber-500/50 bg-amber-500 text-neutral-950"
                : "border-neutral-200 bg-neutral-100 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
            )}
          >
            <Power className="h-4 w-4" />
          </button>
        </div>

        {/* 4-Step Intensity Detents */}
        <div
          role="group"
          aria-label="Beam brightness steps"
          className="relative z-10 mt-4 grid grid-cols-4 gap-1.5"
        >
          {BEAM_STEPS.map((step) => {
            const active = level === step.level;
            return (
              <button
                key={step.level}
                type="button"
                aria-pressed={active}
                onClick={() => setLevel(step.level)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl border py-2 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500",
                  active
                    ? "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "border-neutral-200 bg-neutral-50 text-neutral-500 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-4 rounded-full transition-colors",
                    step.level === 0
                      ? "bg-neutral-300 dark:bg-neutral-700"
                      : level >= step.level
                        ? "bg-amber-500"
                        : "bg-neutral-200 dark:bg-neutral-800"
                  )}
                />
                <span>{step.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default LumenBeamControl;
