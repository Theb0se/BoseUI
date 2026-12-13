"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";

const GAIN_STEPS = ["-6 dB", "0 dB", "+6 dB"] as const;

export interface FieldMicModuleProps {
  /** Initial armed/live state. Default: true */
  defaultArmed?: boolean;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function FieldMicModule({
  defaultArmed = true,
  className,
}: FieldMicModuleProps) {
  const shouldReduceMotion = useReducedMotion();
  const [armed, setArmed] = useState(defaultArmed);
  const [gainIndex, setGainIndex] = useState(1);

  const stereoLevel = armed ? (gainIndex === 2 ? 86 : gainIndex === 1 ? 64 : 38) : 0;

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-pressed={armed}
              aria-label={armed ? "Mute field microphone" : "Arm field microphone"}
              onClick={() => setArmed((a) => !a)}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                armed
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  : "border-neutral-200 bg-neutral-100 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
              )}
            >
              {armed ? (
                <Mic className="h-4 w-4" />
              ) : (
                <MicOff className="h-4 w-4" />
              )}
            </button>

            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold tracking-tight">Field Capsule</p>
                <span
                  className={cn(
                    "inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider",
                    armed
                      ? "bg-rose-500 text-white"
                      : "bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
                  )}
                >
                  {armed ? "REC" : "MUTE"}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                Stereo Condenser · {GAIN_STEPS[gainIndex]}
              </p>
            </div>
          </div>
        </div>

        {/* Dual Stereo VU Meters */}
        <div className="mt-4 space-y-1.5 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-2.5 dark:border-neutral-800 dark:bg-[#060708]">
          {["L", "R"].map((ch, idx) => (
            <div key={ch} className="flex items-center gap-2">
              <span className="w-3 font-mono text-[9px] font-semibold text-neutral-500">
                {ch}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <motion.div
                  initial={false}
                  animate={{
                    width: `${Math.max(0, stereoLevel - idx * 6)}%`,
                  }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0.05 }
                      : { type: "spring", stiffness: 380, damping: 28 }
                  }
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Gain Trim Selector */}
        <div
          role="group"
          aria-label="Microphone preamp gain"
          className="mt-3.5 grid grid-cols-3 gap-1.5"
        >
          {GAIN_STEPS.map((gain, idx) => {
            const active = gainIndex === idx;
            return (
              <button
                key={gain}
                type="button"
                aria-pressed={active}
                onClick={() => setGainIndex(idx)}
                className={cn(
                  "rounded-lg border py-1.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                  active
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                    : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                )}
              >
                {gain}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default FieldMicModule;
