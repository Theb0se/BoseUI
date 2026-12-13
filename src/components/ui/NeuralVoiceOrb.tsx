"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mic, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type NeuralVoiceState = "Standby" | "Listening" | "Thinking" | "Speaking";

const VOICE_STATES: {
  id: NeuralVoiceState;
  shortLabel: string;
  color: string;
  ring: string;
  caption: string;
}[] = [
  {
    id: "Standby",
    shortLabel: "Standby",
    color: "from-neutral-400 to-neutral-500",
    ring: "border-neutral-300 dark:border-neutral-700",
    caption: "Tap mic or state to engage",
  },
  {
    id: "Listening",
    shortLabel: "Listen",
    color: "from-sky-500 to-blue-600",
    ring: "border-sky-400/50",
    caption: "Capturing voice stream…",
  },
  {
    id: "Thinking",
    shortLabel: "Think",
    color: "from-amber-400 to-orange-500",
    ring: "border-amber-400/50",
    caption: "Synthesizing response…",
  },
  {
    id: "Speaking",
    shortLabel: "Speak",
    color: "from-rose-500 to-amber-500",
    ring: "border-rose-400/50",
    caption: "Streaming audio output",
  },
];

export interface NeuralVoiceOrbProps {
  /** Initial assistant state. Default: "Listening" */
  defaultState?: NeuralVoiceState;
  /** Optional className merged into the outer instrument bezel */
  className?: string;
}

export function NeuralVoiceOrb({
  defaultState = "Listening",
  className,
}: NeuralVoiceOrbProps) {
  const shouldReduceMotion = useReducedMotion();
  const [voiceState, setVoiceState] = useState<NeuralVoiceState>(defaultState);

  const meta =
    VOICE_STATES.find((s) => s.id === voiceState) ?? VOICE_STATES[0];

  return (
    <div
      className={cn(
        "w-full max-w-[440px] rounded-[22px] border border-neutral-300/90 bg-gradient-to-b from-neutral-100 to-neutral-200/80 p-1.5 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <div className="flex flex-col items-center rounded-[17px] border border-neutral-200/90 bg-white/95 p-4 text-neutral-950 dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50">
        {/* Top Hardware Header */}
        <div className="flex w-full items-center justify-between font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-rose-500" />
            <span>VOICE CORE</span>
          </span>
          <span className="uppercase">{voiceState}</span>
        </div>

        {/* Harmonic Core Orb */}
        <button
          type="button"
          onClick={() => {
            const idx = VOICE_STATES.findIndex((s) => s.id === voiceState);
            const next = VOICE_STATES[(idx + 1) % VOICE_STATES.length];
            setVoiceState(next.id);
          }}
          aria-label={`Cycle voice assistant state (currently ${voiceState})`}
          className="group relative my-5 flex h-28 w-28 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          {!shouldReduceMotion && voiceState !== "Standby" && (
            <motion.span
              aria-hidden="true"
              animate={{
                scale: voiceState === "Speaking" ? [1, 1.32, 1] : [1, 1.18, 1],
                opacity: [0.45, 0.12, 0.45],
              }}
              transition={{
                duration: voiceState === "Thinking" ? 1.4 : 2.1,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={cn(
                "absolute inset-0 rounded-full border-2",
                meta.ring
              )}
            />
          )}

          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : {
                    scale:
                      voiceState === "Speaking"
                        ? [1, 1.07, 0.96, 1]
                        : voiceState === "Listening"
                          ? [1, 1.04, 1]
                          : 1,
                  }
            }
            transition={{
              duration: 1.8,
              repeat: voiceState === "Standby" ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className={cn(
              "relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr shadow-lg transition-all",
              meta.color
            )}
          >
            <Mic className="h-6 w-6 text-white" />
          </motion.div>
        </button>

        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
          {meta.caption}
        </p>

        {/* State Tabs */}
        <div
          role="tablist"
          aria-label="Voice assistant state"
          className="mt-4 grid w-full grid-cols-4 gap-1 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-900/70"
        >
          {VOICE_STATES.map((s) => {
            const active = voiceState === s.id;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setVoiceState(s.id)}
                className={cn(
                  "relative rounded-lg py-1 font-mono text-[9px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                  active
                    ? "text-neutral-950 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="neural-voice-orb-tab"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 480, damping: 34 }
                    }
                    className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-neutral-800"
                  />
                )}
                <span className="relative z-10">{s.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default NeuralVoiceOrb;
