"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const BANDS = [
  { id: "6ghz", label: "6 GHz", speed: "2.4 Gbps", bars: 4 },
  { id: "5ghz", label: "5 GHz", speed: "1.2 Gbps", bars: 3 },
  { id: "24ghz", label: "2.4 GHz", speed: "450 Mbps", bars: 4 },
] as const;

export interface NetworkSignalTileProps {
  /** Initial Wi-Fi radio state. Default: true */
  defaultConnected?: boolean;
  /** Network SSID label. Default: "Studio_Mesh_6E" */
  ssid?: string;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function NetworkSignalTile({
  defaultConnected = true,
  ssid = "Studio_Mesh_6E",
  className,
}: NetworkSignalTileProps) {
  const shouldReduceMotion = useReducedMotion();
  const [connected, setConnected] = useState(defaultConnected);
  const [bandIndex, setBandIndex] = useState(0);

  const band = BANDS[bandIndex] ?? BANDS[0];

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Radio Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Animated Signal Arc Icon */}
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {[
                  "M 5 12.55 a 11 11 0 0 1 14.08 0",
                  "M 8.53 16.11 a 6 6 0 0 1 6.95 0",
                ].map((d, idx) => {
                  const active = connected && band.bars >= 4 - idx;
                  return (
                    <motion.path
                      key={d}
                      d={d}
                      stroke="currentColor"
                      strokeWidth={2}
                      animate={{
                        opacity: active ? 1 : 0.2,
                      }}
                      transition={
                        shouldReduceMotion ? { duration: 0.05 } : { duration: 0.2 }
                      }
                      className={
                        active
                          ? "text-emerald-500 dark:text-emerald-400"
                          : "text-neutral-400 dark:text-neutral-600"
                      }
                    />
                  );
                })}
                <circle
                  cx="12"
                  cy="19"
                  r="1.5"
                  className={
                    connected
                      ? "fill-emerald-500 dark:fill-emerald-400"
                      : "fill-neutral-400 dark:fill-neutral-600"
                  }
                />
              </svg>
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-semibold tracking-tight">
                {connected ? ssid : "Wi-Fi Offline"}
              </p>
              <p className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
                <span>{connected ? `WPA3 · ${band.speed}` : "Radio disabled"}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={connected}
            aria-label="Toggle Wi-Fi radio"
            onClick={() => setConnected((c) => !c)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
              connected
                ? "border-emerald-500/40 bg-emerald-500"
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
                connected ? "ml-auto" : "mr-auto"
              )}
            />
          </button>
        </div>

        {/* Frequency Band Selector */}
        <div
          role="group"
          aria-label="Wireless frequency band"
          className="mt-4 grid grid-cols-3 gap-1.5"
        >
          {BANDS.map((b, idx) => {
            const selected = connected && bandIndex === idx;
            return (
              <button
                key={b.id}
                type="button"
                disabled={!connected}
                aria-pressed={selected}
                onClick={() => setBandIndex(idx)}
                className={cn(
                  "rounded-xl border py-1.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-45",
                  selected
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                )}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default NetworkSignalTile;
