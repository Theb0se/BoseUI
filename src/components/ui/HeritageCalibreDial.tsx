"use client";

import React, { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const ROMAN_NUMERALS = [
  "XII",
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
] as const;

export interface HeritageCalibreDialProps {
  /** Movement mode for the second hand: smooth mechanical sweep or 1Hz quartz tick */
  defaultMovement?: "sweep" | "quartz";
  /** Calibre designation etched on the dial. Default: "CAL. B-02" */
  calibreLabel?: string;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function HeritageCalibreDial({
  defaultMovement = "sweep",
  calibreLabel = "CAL. B-02",
  className,
}: HeritageCalibreDialProps) {
  const shouldReduceMotion = useReducedMotion();
  const [movement, setMovement] = useState<"sweep" | "quartz">(defaultMovement);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = movement === "sweep" && !shouldReduceMotion ? 50 : 1000;
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [movement, shouldReduceMotion]);

  const hours = now ? now.getHours() % 12 : 10;
  const minutes = now ? now.getMinutes() : 10;
  const seconds = now ? now.getSeconds() : 28;
  const ms = now ? now.getMilliseconds() : 0;

  const effectiveSec =
    movement === "sweep" && !shouldReduceMotion ? seconds + ms / 1000 : seconds;
  const secDeg = effectiveSec * 6;
  const minDeg = (minutes + seconds / 60) * 6;
  const hourDeg = (hours + minutes / 60) * 30;

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="flex flex-col items-center rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Etch & Movement Switch */}
        <div className="flex w-full items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
            {calibreLabel}
          </span>
          <button
            type="button"
            onClick={() =>
              setMovement((m) => (m === "sweep" ? "quartz" : "sweep"))
            }
            aria-pressed={movement === "sweep"}
            className="rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-700 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {movement}
          </button>
        </div>

        {/* Roman Dial */}
        <div className="relative mt-4 flex h-44 w-44 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50/90 shadow-inner dark:border-neutral-800 dark:bg-[#060708]">
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full"
            role="img"
            aria-label={`Roman numeral calibre dial in ${movement} mode`}
          >
            {/* Inner chapter ring */}
            <circle
              cx="100"
              cy="100"
              r="54"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeDasharray="2 3"
              className="text-neutral-300 dark:text-neutral-700"
            />

            {/* Roman Numerals */}
            {ROMAN_NUMERALS.map((num, idx) => {
              const rad = ((idx * 30 - 90) * Math.PI) / 180;
              const x = 100 + Math.cos(rad) * 72;
              const y = 100 + Math.sin(rad) * 72;
              return (
                <text
                  key={num}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className={cn(
                    "font-serif text-[11px] font-semibold tracking-tight",
                    idx % 3 === 0
                      ? "fill-neutral-900 dark:fill-neutral-100"
                      : "fill-neutral-500 dark:fill-neutral-400"
                  )}
                >
                  {num}
                </text>
              );
            })}

            {/* Sub-dial ring at 6 */}
            <circle
              cx="100"
              cy="132"
              r="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-neutral-300 dark:text-neutral-700"
            />
            <line
              x1="100"
              y1="132"
              x2="100"
              y2="120"
              stroke="#f59e0b"
              strokeWidth="1.5"
              strokeLinecap="round"
              transform={`rotate(${secDeg} 100 132)`}
            />

            {/* Hour & Minute Hands */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="56"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${hourDeg} 100 100)`}
              className="text-neutral-950 dark:text-white"
            />
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="38"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              transform={`rotate(${minDeg} 100 100)`}
              className="text-neutral-700 dark:text-neutral-300"
            />
            <circle cx="100" cy="100" r="3.5" fill="#f59e0b" />
          </svg>
        </div>

        <div className="mt-3 flex w-full items-center justify-between font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
          <span>60S SUB-DIAL</span>
          <span className="tabular-nums text-amber-600 dark:text-amber-400">
            {String(seconds).padStart(2, "0")}s
          </span>
        </div>
      </div>
    </div>
  );
}

export default HeritageCalibreDial;
