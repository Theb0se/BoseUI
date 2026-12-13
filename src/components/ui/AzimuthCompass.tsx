"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Compass as CompassIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const CARDINALS = [
  { label: "N", deg: 0 },
  { label: "E", deg: 90 },
  { label: "S", deg: 180 },
  { label: "W", deg: 270 },
] as const;

export interface AzimuthCompassProps {
  /** Initial bearing in degrees (0-359). Default: 42 */
  initialBearing?: number;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

function getHeadingLabel(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(((deg % 360) / 45)) % 8] ?? "N";
}

export function AzimuthCompass({
  initialBearing = 42,
  className,
}: AzimuthCompassProps) {
  const shouldReduceMotion = useReducedMotion();
  const [bearing, setBearing] = useState(((initialBearing % 360) + 360) % 360);

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="flex flex-col items-center rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Bearing Readout */}
        <div className="flex w-full items-center justify-between font-mono text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
            <CompassIcon className="h-3.5 w-3.5 text-rose-500" />
            <span>AZIMUTH</span>
          </span>
          <span className="font-bold tabular-nums">
            {bearing}° {getHeadingLabel(bearing)}
          </span>
        </div>

        {/* Dial Face */}
        <div className="relative my-4 flex h-44 w-44 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50/90 shadow-inner dark:border-neutral-800 dark:bg-[#060708]">
          {/* Fixed Reference Lubber Line */}
          <span
            aria-hidden="true"
            className="absolute top-1.5 h-2.5 w-0.5 rounded-full bg-rose-500"
          />

          <motion.svg
            viewBox="0 0 200 200"
            animate={{ rotate: -bearing }}
            transition={
              shouldReduceMotion
                ? { duration: 0.08 }
                : { type: "spring", stiffness: 160, damping: 20 }
            }
            className="h-full w-full"
            role="img"
            aria-label={`Compass dial pointing to ${bearing} degrees ${getHeadingLabel(bearing)}`}
          >
            {/* 36 Degree Ticks */}
            {Array.from({ length: 36 }).map((_, idx) => {
              const major = idx % 9 === 0;
              return (
                <line
                  key={idx}
                  x1="100"
                  y1={major ? 14 : 16}
                  x2="100"
                  y2={major ? 24 : 20}
                  transform={`rotate(${idx * 10} 100 100)`}
                  stroke="currentColor"
                  strokeWidth={major ? 2 : 1}
                  className={
                    major
                      ? "text-neutral-800 dark:text-neutral-200"
                      : "text-neutral-300 dark:text-neutral-700"
                  }
                />
              );
            })}

            {/* Cardinal Labels */}
            {CARDINALS.map((c) => {
              const rad = ((c.deg - 90) * Math.PI) / 180;
              const x = 100 + Math.cos(rad) * 62;
              const y = 100 + Math.sin(rad) * 62;
              return (
                <text
                  key={c.label}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className={cn(
                    "font-mono text-[12px] font-bold",
                    c.label === "N"
                      ? "fill-rose-500"
                      : "fill-neutral-700 dark:fill-neutral-300"
                  )}
                >
                  {c.label}
                </text>
              );
            })}

            {/* Needle */}
            <polygon points="100,48 93,100 107,100" fill="#f43f5e" />
            <polygon
              points="100,152 93,100 107,100"
              className="fill-neutral-400 dark:fill-neutral-600"
            />
            <circle cx="100" cy="100" r="4" className="fill-white dark:fill-neutral-950" />
          </motion.svg>
        </div>

        {/* Bearing Scrubber & Cardinal Presets */}
        <input
          type="range"
          min={0}
          max={359}
          value={bearing}
          onChange={(e) => setBearing(Number(e.target.value))}
          aria-label="Rotate compass heading"
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-rose-500 dark:bg-neutral-800"
        />

        <div className="mt-3 grid w-full grid-cols-4 gap-1.5">
          {CARDINALS.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => setBearing(c.deg)}
              className="rounded-lg border border-neutral-200 bg-neutral-50 py-1 font-mono text-[10px] font-semibold text-neutral-700 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AzimuthCompass;
