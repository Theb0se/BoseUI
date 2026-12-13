"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Clock, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export type ClockZoneKey = "LOCAL" | "UTC" | "NYC" | "TYO";

interface ZoneSpec {
  label: string;
  city: string;
  timeZone?: string;
  tag: string;
}

const CLOCK_ZONES: Record<ClockZoneKey, ZoneSpec> = {
  LOCAL: { label: "LOCAL", city: "System Time", tag: "LOC" },
  UTC: { label: "UTC", city: "Greenwich", timeZone: "UTC", tag: "GMT" },
  NYC: { label: "NYC", city: "New York", timeZone: "America/New_York", tag: "EST" },
  TYO: { label: "TYO", city: "Tokyo", timeZone: "Asia/Tokyo", tag: "JST" },
};

export interface QuartzDigitalClockProps {
  /** Initial timezone tab. Default: "LOCAL" */
  defaultZone?: ClockZoneKey;
  /** Default 24-hour display mode. Default: false */
  defaultUse24Hour?: boolean;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

interface RollingDigitProps {
  value: string;
  sizeClass?: string;
  reducedMotion: boolean | null;
}

function RollingDigit({
  value,
  sizeClass = "h-12 w-7 text-4xl sm:h-14 sm:w-8 sm:text-5xl",
  reducedMotion,
}: RollingDigitProps) {
  if (reducedMotion) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center font-mono font-bold tracking-tight tabular-nums",
          sizeClass
        )}
      >
        {value}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden font-mono font-bold tracking-tight tabular-nums",
        sizeClass
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "65%", opacity: 0, filter: "blur(2px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-65%", opacity: 0, filter: "blur(2px)" }}
          transition={{ type: "spring", stiffness: 360, damping: 28, mass: 0.7 }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function getZoneClockParts(date: Date, timeZone: string | undefined, use24Hour: boolean) {
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: !use24Hour,
    weekday: "short",
    month: "short",
    day: "2-digit",
    ...(timeZone ? { timeZone } : {}),
  };

  const parts = new Intl.DateTimeFormat("en-US", options).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  let hours = pick("hour");
  if (use24Hour && hours === "24") hours = "00";
  hours = hours.padStart(2, "0");

  const minutes = pick("minute").padStart(2, "0");
  const seconds = pick("second").padStart(2, "0");
  const dayPeriod = pick("dayPeriod").toUpperCase();
  const weekday = pick("weekday").toUpperCase();
  const month = pick("month").toUpperCase();
  const day = pick("day");

  return {
    hours,
    minutes,
    seconds,
    numericSeconds: Number.parseInt(seconds, 10) || 0,
    dayPeriod,
    dateLine: `${weekday} · ${month} ${day}`,
  };
}

export function QuartzDigitalClock({
  defaultZone = "LOCAL",
  defaultUse24Hour = false,
  className,
}: QuartzDigitalClockProps) {
  const shouldReduceMotion = useReducedMotion();
  const [zone, setZone] = useState<ClockZoneKey>(defaultZone);
  const [use24Hour, setUse24Hour] = useState(defaultUse24Hour);
  const [now, setNow] = useState<Date>(() => new Date(2026, 11, 13, 10, 42, 18));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    setNow(new Date());
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const spec = CLOCK_ZONES[zone];
  const { hours, minutes, seconds, numericSeconds, dayPeriod, dateLine } =
    getZoneClockParts(now, spec.timeZone, use24Hour);
  const colonBright = !hydrated || numericSeconds % 2 === 0;
  const secondPct = Math.round(((numericSeconds + 1) / 60) * 100);

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Instrument Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                Quartz Chrono
              </div>
              <div className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                {spec.city}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setUse24Hour((prev) => !prev)}
            aria-pressed={use24Hour}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-neutral-700 transition-colors hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full transition-colors",
                use24Hour ? "bg-amber-500" : "bg-sky-500"
              )}
            />
            {use24Hour ? "24H" : "12H"}
          </button>
        </div>

        {/* Recessed Luminous LCD Display Bay */}
        <div className="mt-4 rounded-xl border border-neutral-200/90 bg-neutral-50/90 px-4 py-4 shadow-inner dark:border-neutral-800 dark:bg-[#060709]">
          <div className="flex items-center justify-between font-mono text-[10px] font-medium tracking-wider text-neutral-500 dark:text-neutral-400">
            <span>{dateLine}</span>
            <span className="rounded border border-neutral-200/80 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
              {spec.tag}
            </span>
          </div>

          <div
            className="mt-3 flex items-baseline justify-between gap-2"
            aria-label={`Current time ${hours}:${minutes}:${seconds}${dayPeriod ? ` ${dayPeriod}` : ""}`}
          >
            <div className="flex items-center">
              <RollingDigit value={hours[0]} reducedMotion={shouldReduceMotion} />
              <RollingDigit value={hours[1]} reducedMotion={shouldReduceMotion} />

              <span
                aria-hidden="true"
                className={cn(
                  "mx-1 font-mono text-3xl font-bold transition-opacity duration-200 sm:text-4xl",
                  shouldReduceMotion
                    ? "opacity-90"
                    : colonBright
                    ? "opacity-100 text-amber-500"
                    : "opacity-30 text-neutral-400 dark:text-neutral-600"
                )}
              >
                :
              </span>

              <RollingDigit value={minutes[0]} reducedMotion={shouldReduceMotion} />
              <RollingDigit value={minutes[1]} reducedMotion={shouldReduceMotion} />
            </div>

            <div className="flex flex-col items-end justify-end">
              {!use24Hour && dayPeriod && (
                <span className="mb-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-amber-700 dark:text-amber-300">
                  {dayPeriod}
                </span>
              )}
              <div className="flex items-center text-neutral-600 dark:text-neutral-300">
                <RollingDigit
                  value={seconds[0]}
                  sizeClass="h-6 w-3.5 text-base sm:h-7 sm:w-4 sm:text-lg"
                  reducedMotion={shouldReduceMotion}
                />
                <RollingDigit
                  value={seconds[1]}
                  sizeClass="h-6 w-3.5 text-base sm:h-7 sm:w-4 sm:text-lg"
                  reducedMotion={shouldReduceMotion}
                />
              </div>
            </div>
          </div>

          {/* 60-second sweep bar */}
          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
              <motion.div
                className="h-full rounded-full bg-amber-500"
                initial={false}
                animate={{ width: `${secondPct}%` }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 260, damping: 28 }
                }
              />
            </div>
          </div>
        </div>

        {/* Timezone Tabs */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            <Globe className="h-3 w-3" />
            Zone
          </span>
          <div
            role="tablist"
            aria-label="Select clock timezone"
            className="grid flex-1 grid-cols-4 gap-1 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-900/70"
          >
            {(Object.keys(CLOCK_ZONES) as ClockZoneKey[]).map((key) => {
              const active = zone === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setZone(key)}
                  className={cn(
                    "relative rounded-lg py-1 font-mono text-[10px] font-semibold tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500",
                    active
                      ? "text-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="quartz-clock-zone-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 460, damping: 32 }
                      }
                      className="absolute inset-0 rounded-lg bg-white shadow-2xs dark:bg-neutral-800"
                    />
                  )}
                  <span className="relative z-10">{CLOCK_ZONES[key].label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuartzDigitalClock;
