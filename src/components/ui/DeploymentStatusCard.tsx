"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, GitBranch, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DeploymentStatusCardProps {
  branch?: string;
  sha?: string;
  duration?: string;
  className?: string;
}

const STAGES = ["Build", "Preview", "Live"] as const;

export function DeploymentStatusCard({
  branch = "main",
  sha = "a4f9c2d",
  duration = "18.4s",
  className,
}: DeploymentStatusCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [stageIndex, setStageIndex] = useState(2);

  return (
    <article className={cn("w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-neutral-950 dark:text-white">
            <GitBranch className="h-3.5 w-3.5 text-neutral-500" />
            <span className="font-mono">{branch}</span>
          </div>
          <p className="mt-0.5 font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
            commit {sha} · {duration}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setStageIndex((i) => (i + 1) % STAGES.length)}
          className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-[11px] font-medium text-neutral-700 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
        >
          Step
        </button>
      </div>

      {/* 3-step pipeline */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        {STAGES.map((stage, i) => {
          const done = i < stageIndex || (stageIndex === STAGES.length - 1 && i === stageIndex);
          const active = i === stageIndex && !done;
          return (
            <div key={stage} className="space-y-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <motion.div
                  initial={false}
                  animate={{ scaleX: done ? 1 : active ? 0.6 : 0 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "0% 50%" }}
                  className={cn("h-full w-full rounded-full", done ? "bg-emerald-500" : "bg-amber-500")}
                />
              </div>
              <div className="flex items-center gap-1 text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                {done ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : active ? (
                  <Loader2 className="h-3 w-3 animate-spin text-amber-500" />
                ) : null}
                <span>{stage}</span>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

export default DeploymentStatusCard;
