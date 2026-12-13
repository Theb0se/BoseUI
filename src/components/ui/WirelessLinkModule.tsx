"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Bluetooth, Headphones, Keyboard, Mouse } from "lucide-react";
import { cn } from "@/lib/utils";

interface LinkedPeripheral {
  id: string;
  name: string;
  type: "audio" | "keyboard" | "mouse";
  rssi: string;
}

const DEFAULT_DEVICES: LinkedPeripheral[] = [
  { id: "studio-buds", name: "Bose Studio Buds", type: "audio", rssi: "-42 dBm" },
  { id: "keychron", name: "Keychron Q1 Pro", type: "keyboard", rssi: "-51 dBm" },
  { id: "trackpad", name: "Precision Trackpad", type: "mouse", rssi: "-58 dBm" },
];

export interface WirelessLinkModuleProps {
  /** Initial radio power state. Default: true */
  defaultEnabled?: boolean;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function WirelessLinkModule({
  defaultEnabled = true,
  className,
}: WirelessLinkModuleProps) {
  const shouldReduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(defaultEnabled);
  const [connectedIds, setConnectedIds] = useState<string[]>([
    "studio-buds",
    "keychron",
  ]);

  const toggleDevice = (id: string) => {
    if (!enabled) return;
    setConnectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const renderIcon = (type: LinkedPeripheral["type"]) => {
    if (type === "audio") return <Headphones className="h-3.5 w-3.5" />;
    if (type === "keyboard") return <Keyboard className="h-3.5 w-3.5" />;
    return <Mouse className="h-3.5 w-3.5" />;
  };

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Transceiver Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
              {enabled && !shouldReduceMotion && (
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.55], opacity: [0.45, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                  className="absolute inset-0 rounded-xl border border-sky-500/60"
                />
              )}
              <Bluetooth
                className={cn(
                  "h-4 w-4 transition-colors",
                  enabled
                    ? "text-sky-600 dark:text-sky-400"
                    : "text-neutral-400 dark:text-neutral-600"
                )}
              />
            </div>

            <div>
              <p className="text-xs font-semibold tracking-tight">RF Wireless Link</p>
              <p className="mt-0.5 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                {enabled
                  ? `${connectedIds.length} active · BLE 5.3`
                  : "Radio standby"}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label="Toggle Bluetooth radio"
            onClick={() => setEnabled((v) => !v)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
              enabled
                ? "border-sky-500/40 bg-sky-500"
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
                enabled ? "ml-auto" : "mr-auto"
              )}
            />
          </button>
        </div>

        {/* Paired Devices List */}
        <div className="mt-4 space-y-1.5">
          {DEFAULT_DEVICES.map((device) => {
            const isConnected = enabled && connectedIds.includes(device.id);
            return (
              <button
                key={device.id}
                type="button"
                disabled={!enabled}
                aria-pressed={isConnected}
                onClick={() => toggleDevice(device.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-45",
                  isConnected
                    ? "border-sky-500/30 bg-sky-500/10 text-neutral-950 dark:text-white"
                    : "border-neutral-200/80 bg-neutral-50/70 text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400"
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      "shrink-0",
                      isConnected
                        ? "text-sky-600 dark:text-sky-400"
                        : "text-neutral-400"
                    )}
                  >
                    {renderIcon(device.type)}
                  </span>
                  <span className="truncate text-xs font-medium">
                    {device.name}
                  </span>
                </div>

                <span className="ml-2 shrink-0 font-mono text-[10px] tabular-nums text-neutral-500 dark:text-neutral-400">
                  {isConnected ? device.rssi : "Idle"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default WirelessLinkModule;
