"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause, Flag, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SplitChronographProps {
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

function formatChrono(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  const centis = String(Math.floor((ms % 1000) / 10)).padStart(2, "0");
  return `${mins}:${secs}.${centis}`;
}

export function SplitChronograph({ className }: SplitChronographProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - elapsedMs;
    const id = setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 30);
    return () => clearInterval(id);
  }, [running, elapsedMs]);

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Tag */}
        <div className="flex items-center justify-between font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                running ? "bg-emerald-500 animate-pulse" : "bg-neutral-400"
              )}
            />
            <span>CHRONOGRAPH</span>
          </span>
          <span>{laps.length} LAPS</span>
        </div>

        {/* Digital Millisecond Faceplate */}
        <div className="mt-3 rounded-xl border border-neutral-200/80 bg-neutral-100/80 py-4 text-center dark:border-neutral-800 dark:bg-[#060708]">
          <span className="font-mono text-3xl font-bold tracking-tight tabular-nums">
            {formatChrono(elapsedMs)}
          </span>
        </div>

        {/* Transport Controls */}
        <div className="mt-3.5 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            aria-pressed={running}
            className={cn(
              "inline-flex h-9 items-center justify-center gap-1 rounded-xl border font-mono text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
              running
                ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "border-emerald-500/40 bg-emerald-500 text-white"
            )}
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{running ? "Stop" : "Start"}</span>
          </button>

          <button
            type="button"
            disabled={!running && elapsedMs === 0}
            onClick={() => setLaps((prev) => [elapsedMs, ...prev].slice(0, 4))}
            className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-neutral-200 bg-neutral-50 font-mono text-[11px] font-medium text-neutral-700 transition-colors hover:border-neutral-300 disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Flag className="h-3 w-3" />
            <span>Lap</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setElapsedMs(0);
              setLaps([]);
            }}
            aria-label="Reset chronograph"
            className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-neutral-200 bg-neutral-50 font-mono text-[11px] font-medium text-neutral-700 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        {/* Captured Lap Splits */}
        {laps.length > 0 && (
          <div className="mt-3 space-y-1 border-t border-neutral-100 pt-2.5 dark:border-neutral-800/80">
            {laps.map((lapMs, idx) => (
              <div
                key={`${lapMs}-${idx}`}
                className="flex items-center justify-between font-mono text-[11px] text-neutral-600 dark:text-neutral-400"
              >
                <span>LAP {String(laps.length - idx).padStart(2, "0")}</span>
                <span className="tabular-nums font-medium text-neutral-900 dark:text-neutral-200">
                  {formatChrono(lapMs)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SplitChronograph;
