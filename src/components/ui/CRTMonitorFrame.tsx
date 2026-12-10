"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Power, Tv } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CRTMonitorChannel {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  src?: string;
}

export interface CRTMonitorFrameProps {
  /** Channels displayed inside the CRT screen. */
  channels?: CRTMonitorChannel[];
  /** Enable horizontal scanline overlay. */
  scanlines?: boolean;
  /** Optional custom content rendered inside the active screen. */
  children?: React.ReactNode;
  /** Additional Tailwind CSS classes for the monitor bezel. */
  className?: string;
}

const DEFAULT_CHANNELS: CRTMonitorChannel[] = [
  {
    id: "ch1",
    label: "CH 01",
    title: "Alpine Relay",
    subtitle: "SIGNAL 60Hz · PAL",
    src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ch2",
    label: "CH 02",
    title: "Studio Feed",
    subtitle: "MONO SYNC · 480i",
    src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ch3",
    label: "CH 03",
    title: "Night Ocean",
    subtitle: "AUX IN · 59.94Hz",
    src: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=900&q=80",
  },
];

/**
 * Minimal retro CRT monitor bezel with scanlines, channel switching,
 * and an authentic horizontal-line CRT power collapse animation.
 */
export function CRTMonitorFrame({
  channels = DEFAULT_CHANNELS,
  scanlines = true,
  children,
  className,
}: CRTMonitorFrameProps) {
  const shouldReduceMotion = useReducedMotion();
  const [powered, setPowered] = useState(true);
  const [channelIdx, setChannelIdx] = useState(0);
  const [switching, setSwitching] = useState(false);

  const active = channels[channelIdx % channels.length] ?? channels[0];

  const handleChannel = () => {
    if (!powered) return;
    setSwitching(true);
    setChannelIdx((idx) => (idx + 1) % channels.length);
  };

  useEffect(() => {
    if (!switching) return;
    const t = setTimeout(() => setSwitching(false), 180);
    return () => clearTimeout(t);
  }, [switching]);

  return (
    <div
      className={cn(
        "w-full max-w-md rounded-2xl border border-black/15 bg-neutral-900 p-3.5 text-white shadow-lg dark:border-white/15",
        className
      )}
    >
      {/* Curved Glass Viewport */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-black">
        <AnimatePresence mode="wait">
          {powered ? (
            <motion.div
              key="crt-on"
              initial={
                shouldReduceMotion
                  ? false
                  : { scaleY: 0.02, scaleX: 0.4, opacity: 0.6 }
              }
              animate={{ scaleY: 1, scaleX: 1, opacity: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { scaleY: 0.015, scaleX: 0.15, opacity: 0 }
              }
              transition={{
                duration: shouldReduceMotion ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative h-full w-full origin-center"
            >
              {children ?? (
                <>
                  {active.src && (
                    <img
                      src={active.src}
                      alt={active.title}
                      className={cn(
                        "h-full w-full object-cover grayscale contrast-125 transition-opacity duration-150",
                        switching && "opacity-35"
                      )}
                    />
                  )}
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between font-mono text-[10px] tracking-wider text-emerald-300/90 drop-shadow">
                    <span>{active.label}</span>
                    <span>{active.subtitle}</span>
                  </div>
                  <div className="absolute inset-x-3 bottom-3 flex items-end justify-between">
                    <span className="rounded bg-black/65 px-2 py-0.5 font-mono text-xs text-white/90">
                      {active.title}
                    </span>
                  </div>
                </>
              )}

              {/* Brief Channel Switch Static */}
              {switching && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.22)_0px,rgba(0,0,0,0.6)_2px,rgba(255,255,255,0.1)_4px)]"
                />
              )}

              {/* Optional Scanlines */}
              {scanlines && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.32)_0px,rgba(0,0,0,0.32)_1px,transparent_1px,transparent_3px)]"
                />
              )}

              {/* Curved CRT Glass Vignette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_42px_rgba(0,0,0,0.75)]"
              />
            </motion.div>
          ) : (
            <motion.div
              key="crt-off"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex h-full w-full items-center justify-center font-mono text-[11px] uppercase tracking-widest text-white/25"
            >
              Standby
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bezel Controls */}
      <div className="mt-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              "h-2 w-2 rounded-full transition-colors",
              powered
                ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]"
                : "bg-neutral-600"
            )}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
            CRT-900M
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleChannel}
            disabled={!powered}
            aria-label="Switch channel"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-2 font-mono text-[10px] text-white/80 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <Tv className="h-3 w-3" />
            <span>{active.label}</span>
          </button>

          <button
            type="button"
            onClick={() => setPowered((p) => !p)}
            aria-pressed={powered}
            aria-label={powered ? "Power off CRT" : "Power on CRT"}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-white/[0.05] text-white/80 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <Power className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
