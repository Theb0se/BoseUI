"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export type WorldDialCity = "SFO" | "NYC" | "LON" | "TYO";

const CITIES: Record<
  WorldDialCity,
  { name: string; timeZone: string; offsetLabel: string }
> = {
  SFO: { name: "San Francisco", timeZone: "America/Los_Angeles", offsetLabel: "PST" },
  NYC: { name: "New York", timeZone: "America/New_York", offsetLabel: "EST" },
  LON: { name: "London", timeZone: "Europe/London", offsetLabel: "GMT" },
  TYO: { name: "Tokyo", timeZone: "Asia/Tokyo", offsetLabel: "JST" },
};

export interface WorldTimeDialProps {
  /** Initial city selected on the dial. Default: "SFO" */
  defaultCity?: WorldDialCity;
  /** Optional className merged onto the outer instrument bezel */
  className?: string;
}

function readCityClock(date: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = fmt.formatToParts(date);
  const val = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return {
    hours: val("hour") % 24,
    minutes: val("minute"),
    seconds: val("second"),
  };
}

export function WorldTimeDial({
  defaultCity = "SFO",
  className,
}: WorldTimeDialProps) {
  const shouldReduceMotion = useReducedMotion();
  const [city, setCity] = useState<WorldDialCity>(defaultCity);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 250);
    return () => clearInterval(timer);
  }, []);

  const meta = CITIES[city];
  const { hours, minutes, seconds } = now
    ? readCityClock(now, meta.timeZone)
    : { hours: 9, minutes: 41, seconds: 15 };

  const ms = now ? now.getMilliseconds() : 0;
  const secDeg = (shouldReduceMotion ? seconds : seconds + ms / 1000) * 6;
  const minDeg = (minutes + seconds / 60) * 6;
  const hourDeg = ((hours % 12) + minutes / 60) * 30;
  const isDaylight = hours >= 6 && hours < 19;

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Header Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-neutral-200 bg-neutral-100 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
              <Globe className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="text-xs font-semibold leading-none">{meta.name}</p>
              <p className="mt-0.5 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                {meta.offsetLabel} · {isDaylight ? "DAY" : "NIGHT"}
              </p>
            </div>
          </div>

          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums dark:border-neutral-800 dark:bg-neutral-900">
            {String(hours).padStart(2, "0")}:{String(minutes).padStart(2, "0")}
          </span>
        </div>

        {/* Numeric 1-12 Dial */}
        <div className="relative mx-auto mt-4 flex h-44 w-44 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50/90 shadow-inner dark:border-neutral-800 dark:bg-[#060708]">
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full"
            role="img"
            aria-label={`${meta.name} numeric clock showing ${hours}:${String(minutes).padStart(2, "0")}`}
          >
            {/* Outer minute track */}
            <circle
              cx="100"
              cy="100"
              r="88"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-neutral-200 dark:text-neutral-800"
            />

            {/* Numeric 1-12 Indices */}
            {Array.from({ length: 12 }).map((_, i) => {
              const num = i === 0 ? 12 : i;
              const rad = ((i * 30 - 90) * Math.PI) / 180;
              const x = 100 + Math.cos(rad) * 70;
              const y = 100 + Math.sin(rad) * 70;
              return (
                <text
                  key={num}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-neutral-700 font-mono text-[12px] font-semibold dark:fill-neutral-300"
                >
                  {num}
                </text>
              );
            })}

            {/* Hands */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="56"
              stroke="currentColor"
              strokeWidth="4.5"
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
              strokeWidth="2.8"
              strokeLinecap="round"
              transform={`rotate(${minDeg} 100 100)`}
              className="text-neutral-600 dark:text-neutral-300"
            />
            <g transform={`rotate(${secDeg} 100 100)`}>
              <line
                x1="100"
                y1="114"
                x2="100"
                y2="30"
                stroke="#06b6d4"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="100" cy="100" r="3.8" fill="#06b6d4" />
            </g>
          </svg>
        </div>

        {/* City Selector */}
        <div
          role="group"
          aria-label="World cities"
          className="mt-4 grid grid-cols-4 gap-1 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-900/70"
        >
          {(Object.keys(CITIES) as WorldDialCity[]).map((c) => {
            const active = city === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => setCity(c)}
                className={cn(
                  "relative rounded-lg py-1 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500",
                  active
                    ? "text-neutral-950 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="world-time-dial-pill"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 460, damping: 32 }
                    }
                    className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-neutral-800"
                  />
                )}
                <span className="relative z-10">{c}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default WorldTimeDial;
