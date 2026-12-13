"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";

type PresenceState = "Active" | "Focus" | "Away";

const PRESENCE_META: Record<
  PresenceState,
  { dot: string; gradient: string; note: string }
> = {
  Active: {
    dot: "bg-emerald-500",
    gradient: "from-emerald-400 via-teal-500 to-cyan-500",
    note: "Available for pairing",
  },
  Focus: {
    dot: "bg-rose-500",
    gradient: "from-rose-500 via-pink-500 to-amber-500",
    note: "Deep work session",
  },
  Away: {
    dot: "bg-amber-400",
    gradient: "from-amber-400 via-orange-400 to-neutral-500",
    note: "Back at 16:00",
  },
};

export interface OrganicPresenceCardProps {
  /** User display name. Default: "Rishabh Bose" */
  name?: string;
  /** Role or studio title. Default: "Design Engineer" */
  role?: string;
  /** Initial availability status. Default: "Active" */
  defaultStatus?: PresenceState;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function OrganicPresenceCard({
  name = "Rishabh Bose",
  role = "Design Engineer",
  defaultStatus = "Active",
  className,
}: OrganicPresenceCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [status, setStatus] = useState<PresenceState>(defaultStatus);
  const meta = PRESENCE_META[status];

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="flex flex-col items-center rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-center text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Morphing Organic Avatar Blob */}
        <div className="relative my-2 flex h-24 w-24 items-center justify-center">
          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : {
                    borderRadius: [
                      "44% 56% 62% 38% / 48% 42% 58% 52%",
                      "58% 42% 45% 55% / 56% 60% 40% 44%",
                      "44% 56% 62% 38% / 48% 42% 58% 52%",
                    ],
                  }
            }
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className={cn(
              "flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr shadow-md",
              meta.gradient
            )}
          >
            <User className="h-8 w-8 text-white" />
          </motion.div>

          <span
            className={cn(
              "absolute bottom-2 right-2 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-[#0B0C0E]",
              meta.dot
            )}
          />
        </div>

        <h3 className="mt-1 text-sm font-semibold tracking-tight">{name}</h3>
        <p className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
          {role} · {meta.note}
        </p>

        {/* Availability Selector */}
        <div
          role="group"
          aria-label="Availability status"
          className="mt-4 grid w-full grid-cols-3 gap-1.5"
        >
          {(Object.keys(PRESENCE_META) as PresenceState[]).map((s) => {
            const active = status === s;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={active}
                onClick={() => setStatus(s)}
                className={cn(
                  "rounded-lg border py-1.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                  active
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                    : "border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                )}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default OrganicPresenceCard;
