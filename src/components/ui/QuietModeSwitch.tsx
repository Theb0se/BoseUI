"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Moon, BellOff, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

type SilencePreset = "1h" | "2h" | "Until 08:00";

const SILENCE_PRESETS: SilencePreset[] = ["1h", "2h", "Until 08:00"];

export interface QuietModeSwitchProps {
  /** Initial quiet-mode active state. Default: true */
  defaultActive?: boolean;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function QuietModeSwitch({
  defaultActive = true,
  className,
}: QuietModeSwitchProps) {
  const shouldReduceMotion = useReducedMotion();
  const [active, setActive] = useState(defaultActive);
  const [preset, setPreset] = useState<SilencePreset>("1h");

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Main Hardware Detent Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : { rotate: active ? -12 : 0, scale: active ? 1.04 : 1 }
              }
              transition={{ type: "spring", stiffness: 400, damping: 24 }}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                active
                  ? "border-violet-500/40 bg-violet-500/15 text-violet-600 dark:text-violet-400"
                  : "border-neutral-200 bg-neutral-100 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
              )}
            >
              {active ? (
                <Moon className="h-4 w-4 fill-current" />
              ) : (
                <Bell className="h-4 w-4" />
              )}
            </motion.div>

            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold tracking-tight">Quiet Mode</p>
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-colors",
                    active ? "bg-violet-500" : "bg-neutral-300 dark:bg-neutral-700"
                  )}
                />
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                {active ? `Silenced · ${preset}` : "Alerts enabled"}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label="Toggle Quiet Mode"
            onClick={() => setActive((v) => !v)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
              active
                ? "border-violet-500/40 bg-violet-500"
                : "border-neutral-300 bg-neutral-200 dark:border-neutral-700 dark:bg-neutral-800"
            )}
          >
            <motion.span
              layout
              transition={
                shouldReduceMotion
                  ? { duration: 0.05 }
                  : { type: "spring", stiffness: 520, damping: 34 }
              }
              className={cn(
                "h-4 w-4 rounded-full bg-white shadow-xs",
                active ? "ml-auto" : "mr-auto"
              )}
            />
          </button>
        </div>

        {/* Duration Chips */}
        <div className="mt-4 border-t border-neutral-100 pt-3 dark:border-neutral-800/80">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
            <span className="inline-flex items-center gap-1">
              <BellOff className="h-3 w-3" />
              SILENCE WINDOW
            </span>
            <span>{active ? "LOCKED" : "STANDBY"}</span>
          </div>
          <div
            role="group"
            aria-label="Silence duration"
            className="grid grid-cols-3 gap-1.5"
          >
            {SILENCE_PRESETS.map((item) => {
              const selected = preset === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setPreset(item);
                    setActive(true);
                  }}
                  className={cn(
                    "rounded-lg border py-1.5 font-mono text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
                    selected && active
                      ? "border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                      : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuietModeSwitch;
