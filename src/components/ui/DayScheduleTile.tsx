"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

const SCHEDULE_DAYS = [
  {
    weekday: "SUN",
    month: "DEC",
    day: 13,
    events: [
      { time: "10:00", title: "Design System Review", tone: "bg-rose-500" },
      { time: "14:30", title: "Motion Spec Sync", tone: "bg-sky-500" },
    ],
  },
  {
    weekday: "MON",
    month: "DEC",
    day: 14,
    events: [
      { time: "09:30", title: "Release Cutover v2.2", tone: "bg-emerald-500" },
      { time: "16:00", title: "Shader Bench Audit", tone: "bg-amber-500" },
    ],
  },
  {
    weekday: "TUE",
    month: "DEC",
    day: 15,
    events: [
      { time: "11:00", title: "Registry Telemetry QA", tone: "bg-violet-500" },
      { time: "15:15", title: "Component Polish", tone: "bg-rose-500" },
    ],
  },
] as const;

export interface DayScheduleTileProps {
  /** Initial day index (0-2). Default: 0 */
  defaultDayIndex?: number;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function DayScheduleTile({
  defaultDayIndex = 0,
  className,
}: DayScheduleTileProps) {
  const shouldReduceMotion = useReducedMotion();
  const [dayIndex, setDayIndex] = useState(
    Math.min(SCHEDULE_DAYS.length - 1, Math.max(0, defaultDayIndex))
  );

  const current = SCHEDULE_DAYS[dayIndex] ?? SCHEDULE_DAYS[0];

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Calendar Strip */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {current.weekday} · {current.month}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={dayIndex === 0}
              onClick={() => setDayIndex((i) => Math.max(0, i - 1))}
              aria-label="Previous day"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors hover:border-neutral-300 disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={dayIndex === SCHEDULE_DAYS.length - 1}
              onClick={() =>
                setDayIndex((i) => Math.min(SCHEDULE_DAYS.length - 1, i + 1))
              }
              aria-label="Next day"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors hover:border-neutral-300 disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Flipping Day Number + Events */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.day}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: shouldReduceMotion ? 0.08 : 0.18 }}
            className="mt-3"
          >
            <div className="font-mono text-4xl font-bold tracking-tight tabular-nums">
              {current.day}
            </div>

            <div className="mt-3.5 space-y-2 border-t border-neutral-100 pt-3 dark:border-neutral-800/80">
              {current.events.map((ev) => (
                <div
                  key={ev.time}
                  className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200/80 bg-neutral-50/80 px-2.5 py-2 dark:border-neutral-800 dark:bg-[#060708]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={cn("h-2 w-2 shrink-0 rounded-full", ev.tone)} />
                    <span className="truncate text-xs font-medium">{ev.title}</span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-neutral-500 dark:text-neutral-400">
                    {ev.time}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default DayScheduleTile;
