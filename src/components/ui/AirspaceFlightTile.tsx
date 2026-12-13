"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Plane, Clock, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FlightLeg {
  id: string;
  flightNumber: string;
  originCode: string;
  originCity: string;
  destCode: string;
  destCity: string;
  departureTime: string;
  arrivalTime: string;
  gate: string;
  terminal: string;
  status: "On Time" | "Boarding" | "In Air";
  progress: number;
  etaText: string;
}

export interface AirspaceFlightTileProps {
  legs?: FlightLeg[];
  initialLegIndex?: number;
  className?: string;
}

const DEFAULT_LEGS: FlightLeg[] = [
  {
    id: "ba-284",
    flightNumber: "BA 284",
    originCode: "SFO",
    originCity: "San Francisco",
    destCode: "LHR",
    destCity: "London",
    departureTime: "16:20",
    arrivalTime: "10:45",
    gate: "G92",
    terminal: "T5",
    status: "In Air",
    progress: 0.64,
    etaText: "3h 42m left",
  },
  {
    id: "jl-005",
    flightNumber: "JL 005",
    originCode: "JFK",
    originCity: "New York",
    destCode: "HND",
    destCity: "Tokyo",
    departureTime: "13:15",
    arrivalTime: "17:30",
    gate: "B14",
    terminal: "T3",
    status: "Boarding",
    progress: 0.12,
    etaText: "Gate open",
  },
  {
    id: "lx-18",
    flightNumber: "LX 018",
    originCode: "ZRH",
    originCity: "Zurich",
    destCode: "EWR",
    destCity: "Newark",
    departureTime: "17:05",
    arrivalTime: "19:55",
    gate: "E42",
    terminal: "TB",
    status: "On Time",
    progress: 0.42,
    etaText: "5h 10m left",
  },
];

export function AirspaceFlightTile({
  legs = DEFAULT_LEGS,
  initialLegIndex = 0,
  className = "",
}: AirspaceFlightTileProps) {
  const shouldReduceMotion = useReducedMotion();
  const safeLegs = legs.length > 0 ? legs : DEFAULT_LEGS;
  const [activeIndex, setActiveIndex] = useState(
    Math.min(Math.max(0, initialLegIndex), safeLegs.length - 1)
  );
  const leg = safeLegs[activeIndex];

  const statusTone =
    leg.status === "Boarding"
      ? "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300 dark:border-amber-400/30"
      : leg.status === "In Air"
      ? "bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300 dark:border-sky-400/30"
      : "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300 dark:border-emerald-400/30";

  const dotTone =
    leg.status === "Boarding"
      ? "bg-amber-500"
      : leg.status === "In Air"
      ? "bg-sky-500"
      : "bg-emerald-500";

  // SVG quadratic Bezier point at t along M 16 44 Q 112 6 208 44
  const t = Math.min(Math.max(leg.progress, 0.05), 0.95);
  const inv = 1 - t;
  const planeX = inv * inv * 16 + 2 * inv * t * 112 + t * t * 208;
  const planeY = inv * inv * 44 + 2 * inv * t * 6 + t * t * 44;

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top telemetry header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
              <Plane className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-xs font-semibold tracking-wider text-neutral-800 dark:text-neutral-200">
              {leg.flightNumber}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusTone}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${dotTone}`} />
            {leg.status}
          </span>
        </div>

        {/* Airport codes row */}
        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="font-mono text-2xl font-bold tracking-tight tabular-nums">
              {leg.originCode}
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {leg.originCity}
            </div>
          </div>

          <div className="flex flex-col items-center pb-1 text-neutral-400 dark:text-neutral-500">
            <ArrowRight className="h-3.5 w-3.5" />
            <span className="mt-0.5 font-mono text-[10px] tabular-nums">
              {leg.etaText}
            </span>
          </div>

          <div className="text-right">
            <div className="font-mono text-2xl font-bold tracking-tight tabular-nums">
              {leg.destCode}
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {leg.destCity}
            </div>
          </div>
        </div>

        {/* Flight arc telemetry */}
        <div className="relative my-3 rounded-xl border border-neutral-200/80 bg-neutral-50/90 px-2 py-2 dark:border-neutral-800/80 dark:bg-neutral-900/60">
          <svg
            viewBox="0 0 224 54"
            className="h-12 w-full overflow-visible"
            aria-label={`Flight trajectory from ${leg.originCode} to ${leg.destCode}`}
          >
            <path
              d="M 16 44 Q 112 6 208 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="3 4"
              className="text-neutral-300 dark:text-neutral-700"
            />
            <motion.path
              key={leg.id}
              d="M 16 44 Q 112 6 208 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="text-sky-500 dark:text-sky-400"
              initial={{ pathLength: shouldReduceMotion ? leg.progress : 0 }}
              animate={{ pathLength: leg.progress }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 120, damping: 20 }
              }
            />
            <circle
              cx="16"
              cy="44"
              r="3"
              className="fill-neutral-400 dark:fill-neutral-500"
            />
            <circle
              cx="208"
              cy="44"
              r="3"
              className="fill-sky-500 dark:fill-sky-400"
            />
            <motion.g
              initial={false}
              animate={{ x: planeX, y: planeY }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 140, damping: 22 }
              }
            >
              <circle
                r="6.5"
                className="fill-sky-500/20 dark:fill-sky-400/20"
              />
              <circle
                r="3.2"
                className="fill-sky-600 dark:fill-sky-300"
              />
            </motion.g>
          </svg>
        </div>

        {/* Gate & schedule strip */}
        <div className="grid grid-cols-3 gap-2 rounded-lg border border-neutral-200/80 bg-neutral-100/70 p-2 text-center dark:border-neutral-800/80 dark:bg-neutral-900/70">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Dep
            </div>
            <div className="font-mono text-xs font-semibold tabular-nums">
              {leg.departureTime}
            </div>
          </div>
          <div className="border-x border-neutral-200/80 dark:border-neutral-800/80">
            <div className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Gate
            </div>
            <div className="font-mono text-xs font-semibold tabular-nums text-sky-600 dark:text-sky-400">
              {leg.terminal} · {leg.gate}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Arr
            </div>
            <div className="font-mono text-xs font-semibold tabular-nums">
              {leg.arrivalTime}
            </div>
          </div>
        </div>

        {/* Leg selector */}
        {safeLegs.length > 1 && (
          <div
            className="mt-3 flex items-center justify-between gap-1.5"
            role="tablist"
            aria-label="Select flight leg"
          >
            <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              <Clock className="h-3 w-3" />
              Legs
            </span>
            <div className="flex items-center gap-1">
              {safeLegs.map((item, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveIndex(idx)}
                    className={`rounded-md px-2 py-1 font-mono text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      selected
                        ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950"
                        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                    }`}
                  >
                    {item.destCode}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export default AirspaceFlightTile;
