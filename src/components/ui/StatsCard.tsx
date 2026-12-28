"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatTrend = "up" | "down" | "neutral";

export interface StatsCardProps {
  /** Metric label. Default: "Response time" */
  label?: string;
  /** Primary formatted metric value. Default: "142 ms" */
  value?: string | number;
  /** Change indicator text. Default: "-12.4%" */
  delta?: string;
  /** Trend direction controlling icon and tint. Default: "up" */
  trend?: StatTrend;
  /** Short comparison window label. Default: "vs last 30 days" */
  comparison?: string;
  /** Numeric series used to draw the inline SVG sparkline. */
  series?: number[];
  className?: string;
}

const DEFAULT_SERIES = [38, 44, 41, 52, 49, 63, 58, 72, 69, 81];

function buildSparklinePaths(values: number[], width: number, height: number) {
  if (values.length < 2) {
    return { line: "", area: "" };
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1e-6, max - min);
  const padY = 4;

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = padY + (1 - (v - min) / span) * (height - padY * 2);
    return { x, y };
  });

  const line = points
    .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

  const area = `${line} L${width},${height} L0,${height} Z`;
  return { line, area };
}

export function StatsCard({
  label = "Response time",
  value = "142 ms",
  delta = "+12.4%",
  trend = "up",
  comparison = "vs last 30 days",
  series = DEFAULT_SERIES,
  className,
}: StatsCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const width = 220;
  const height = 44;
  const { line, area } = buildSparklinePaths(series, width, height);

  const trendColor =
    trend === "up"
      ? "text-emerald-600 dark:text-emerald-400"
      : trend === "down"
        ? "text-rose-600 dark:text-rose-400"
        : "text-neutral-500 dark:text-neutral-400";

  const strokeColor =
    trend === "up"
      ? "#10b981"
      : trend === "down"
        ? "#f43f5e"
        : "#737373";

  const TrendIcon =
    trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={cn(
        "flex w-full max-w-xs flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          {label}
        </span>

        {delta && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 font-mono text-xs font-medium tabular-nums",
              trendColor
            )}
          >
            <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{delta}</span>
          </span>
        )}
      </div>

      {/* Primary KPI readout */}
      <div>
        <div className="font-sans text-3xl font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
          {value}
        </div>
        {comparison && (
          <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
            {comparison}
          </p>
        )}
      </div>

      {/* Self-drawing SVG sparkline */}
      {line && (
        <div className="pt-1" aria-hidden="true">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            fill="none"
            className="h-11 w-full overflow-visible"
            preserveAspectRatio="none"
          >
            <path d={area} fill={strokeColor} opacity="0.1" />
            <motion.path
              d={line}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        </div>
      )}
    </motion.article>
  );
}

export default StatsCard;
