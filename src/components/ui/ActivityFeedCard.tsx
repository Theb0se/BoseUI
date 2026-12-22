"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GitCommitHorizontal, Plus, Rocket, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ActivityEvent {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
  type: "commit" | "deploy" | "release";
}

export interface ActivityFeedCardProps {
  events?: ActivityEvent[];
  className?: string;
}

const DEFAULT_EVENTS: ActivityEvent[] = [
  { id: "e1", actor: "Rishabh", action: "deployed", target: "production", time: "2m ago", type: "deploy" },
  { id: "e2", actor: "Ananya", action: "pushed to", target: "feat/cards", time: "18m ago", type: "commit" },
  { id: "e3", actor: "Bot", action: "tagged", target: "v2.4.0", time: "1h ago", type: "release" },
];

const ICONS = {
  commit: GitCommitHorizontal,
  deploy: Rocket,
  release: Tag,
};

export function ActivityFeedCard({ events: initial = DEFAULT_EVENTS, className }: ActivityFeedCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [events, setEvents] = useState<ActivityEvent[]>(initial);

  const pushSample = () => {
    const id = `e-${Date.now()}`;
    setEvents((prev) => [
      { id, actor: "Rishabh", action: "shipped", target: "pricing-tier-card", time: "just now", type: "deploy" },
      ...prev.slice(0, 4),
    ]);
  };

  return (
    <article className={cn("w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800/80">
        <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">Recent activity</h3>
        <button
          type="button"
          onClick={pushSample}
          className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-[11px] font-medium text-neutral-700 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
        >
          <Plus className="h-3 w-3" />
          <span>Add event</span>
        </button>
      </div>

      <ul className="mt-3 space-y-1">
        <AnimatePresence initial={false}>
          {events.map((ev) => {
            const Icon = ICONS[ev.type];
            return (
              <motion.li
                key={ev.id}
                layout={!shouldReduceMotion}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-xs hover:bg-neutral-50 dark:hover:bg-neutral-900/50"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate text-neutral-600 dark:text-neutral-400">
                    <strong className="font-medium text-neutral-950 dark:text-white">{ev.actor}</strong>{" "}
                    {ev.action}{" "}
                    <code className="font-mono text-[11px] text-neutral-900 dark:text-neutral-200">{ev.target}</code>
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[10px] tabular-nums text-neutral-400 dark:text-neutral-500">
                  {ev.time}
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </article>
  );
}

export default ActivityFeedCard;
