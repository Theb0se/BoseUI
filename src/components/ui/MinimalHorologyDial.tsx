"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type HorologyZone = "UTC" | "NYC" | "LON" | "TYO";

const ZONE_OFFSETS: Record<HorologyZone, { label: string; timeZone: string }> = {
  UTC: { label: "UTC", timeZone: "UTC" },
  NYC: { label: "NYC", timeZone: "America/New_York" },
  LON: { label: "LON", timeZone: "Europe/London" },
  TYO: { label: "TYO", timeZone: "Asia/Tokyo" },
};

export interface MinimalHorologyDialProps {
  /** Initial timezone preset displayed on the dial. Default: "UTC" */
  defaultZone?: HorologyZone;
  /** Show digital telemetry strip below the dial. Default: true */
  showTelemetry?: boolean;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

function getZoneParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = formatter.formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    hours: get("hour") % 24,
    minutes: get("minute"),
    seconds: get("second"),
  };
}

export function MinimalHorologyDial({
  defaultZone = "UTC",
  showTelemetry = true,
  className,
}: MinimalHorologyDialProps) {
  const shouldReduceMotion = useReducedMotion();
  const [zone, setZone] = useState<HorologyZone>(defaultZone);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 250);
    return () => clearInterval(id);
  }, []);

  const { hours, minutes, seconds } = now
    ? getZoneParts(now, ZONE_OFFSETS[zone].timeZone)
    : { hours: 10, minutes: 10, seconds: 32 };

  const ms = now ? now.getMilliseconds() : 0;
  const smoothSeconds = shouldReduceMotion ? seconds : seconds + ms / 1000;
  const secondDeg = smoothSeconds * 6;
  const minuteDeg = (minutes + seconds / 60) * 6;
  const hourDeg = ((hours % 12) + minutes / 60) * 30;
  const isDay = hours >= 6 && hours < 18;

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="flex flex-col items-center rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Zone Selector */}
        <div
          role="tablist"
          aria-label="Timezone selector"
          className="flex w-full items-center justify-between gap-1 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-900/70"
        >
          {(Object.keys(ZONE_OFFSETS) as HorologyZone[]).map((z) => {
            const active = zone === z;
            return (
              <button
                key={z}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setZone(z)}
                className={cn(
                  "relative flex-1 rounded-lg py-1 font-mono text-[10px] font-medium tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                  active
                    ? "text-neutral-950 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="minimal-horology-zone"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 480, damping: 34 }
                    }
                    className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-neutral-800"
                  />
                )}
                <span className="relative z-10">{z}</span>
              </button>
            );
          })}
        </div>

        {/* Circular Precision Dial */}
        <div className="relative mt-4 flex h-44 w-44 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50/90 shadow-inner dark:border-neutral-800 dark:bg-[#060708]">
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full"
            role="img"
            aria-label={`Minimal horology dial showing ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${zone}`}
          >
            {/* 12 Hour & 60 Minute Index Marks */}
            {Array.from({ length: 60 }).map((_, idx) => {
              const isHour = idx % 5 === 0;
              const angle = idx * 6;
              return (
                <line
                  key={idx}
                  x1="100"
                  y1={isHour ? 12 : 14}
                  x2="100"
                  y2={isHour ? 22 : 18}
                  transform={`rotate(${angle} 100 100)`}
                  stroke="currentColor"
                  strokeWidth={isHour ? 2 : 1}
                  strokeLinecap="round"
                  className={
                    isHour
                      ? "text-neutral-800 dark:text-neutral-200"
                      : "text-neutral-300 dark:text-neutral-700"
                  }
                />
              );
            })}

            {/* Day/Night Status Jewel at 6 o'clock */}
            <circle
              cx="100"
              cy="138"
              r="3"
              className={
                isDay
                  ? "fill-amber-400"
                  : "fill-indigo-400"
              }
            />

            {/* Hour Hand */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="52"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeLinecap="round"
              transform={`rotate(${hourDeg} 100 100)`}
              className="text-neutral-950 dark:text-white"
            />

            {/* Minute Hand */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="34"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${minuteDeg} 100 100)`}
              className="text-neutral-700 dark:text-neutral-200"
            />

            {/* Luminous Rose Second Hand */}
            <g transform={`rotate(${secondDeg} 100 100)`}>
              <line
                x1="100"
                y1="116"
                x2="100"
                y2="28"
                stroke="#f43f5e"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="100" cy="100" r="4" fill="#f43f5e" />
              <circle
                cx="100"
                cy="100"
                r="1.5"
                className="fill-white dark:fill-neutral-950"
              />
            </g>
          </svg>
        </div>

        {/* Digital Telemetry Bar */}
        {showTelemetry && (
          <div className="mt-4 flex w-full items-center justify-between border-t border-neutral-100 pt-3 font-mono text-[11px] dark:border-neutral-800/80">
            <span className="inline-flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isDay ? "bg-amber-400" : "bg-indigo-400"
                )}
              />
              <span>{isDay ? "SOLAR" : "LUNAR"}</span>
            </span>
            <span className="font-semibold tabular-nums text-neutral-950 dark:text-white">
              {String(hours).padStart(2, "0")}:{String(minutes).padStart(2, "0")}:
              {String(seconds).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default MinimalHorologyDial;
