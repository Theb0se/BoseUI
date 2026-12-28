"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DiffLine {
  type: "context" | "removed" | "added";
  oldLine?: number;
  newLine?: number;
  code: string;
}

export interface StreamingDiffViewerProps {
  filename?: string;
  lines?: DiffLine[];
  onAccept?: () => void;
  onReject?: () => void;
  className?: string;
}

const DEFAULT_LINES: DiffLine[] = [
  { type: "context", oldLine: 12, newLine: 12, code: "export function SpringButton({ children }: Props) {" },
  { type: "removed", oldLine: 13, code: "  return <button className=\"px-4 py-2\">{children}</button>;" },
  { type: "added", newLine: 13, code: "  return (" },
  { type: "added", newLine: 14, code: "    <motion.button" },
  { type: "added", newLine: 15, code: "      whileTap={{ scale: 0.97 }}" },
  { type: "added", newLine: 16, code: "      transition={{ type: \"spring\", stiffness: 420, damping: 28 }}" },
  { type: "added", newLine: 17, code: "    >" },
  { type: "added", newLine: 18, code: "      {children}" },
  { type: "added", newLine: 19, code: "    </motion.button>" },
  { type: "added", newLine: 20, code: "  );" },
  { type: "context", oldLine: 14, newLine: 21, code: "}" },
];

export function StreamingDiffViewer({
  filename = "src/components/SpringButton.tsx",
  lines = DEFAULT_LINES,
  onAccept,
  onReject,
  className,
}: StreamingDiffViewerProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [status, setStatus] = useState<"pending" | "accepted" | "rejected">("pending");
  const [replayKey, setReplayKey] = useState(0);

  const addedCount = lines.filter((l) => l.type === "added").length;
  const removedCount = lines.filter((l) => l.type === "removed").length;

  const handleAccept = () => {
    setStatus("accepted");
    onAccept?.();
  };

  const handleReject = () => {
    setStatus("rejected");
    onReject?.();
  };

  const handleReplay = () => {
    setStatus("pending");
    setReplayKey((k) => k + 1);
  };

  return (
    <div
      className={cn(
        "w-full max-w-xl overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#0c0c0e]",
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/80 bg-neutral-50/80 px-3.5 py-2 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate font-mono text-xs text-neutral-800 dark:text-neutral-200">
            {filename}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-emerald-600 dark:text-emerald-400">
            +{addedCount}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-rose-600 dark:text-rose-400">
            −{removedCount}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <AnimatePresence mode="wait" initial={false}>
            {status === "pending" ? (
              <motion.div
                key="actions"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1"
              >
                <button
                  type="button"
                  onClick={handleAccept}
                  className="inline-flex h-6 items-center gap-1 rounded-md bg-emerald-600 px-2 text-[11px] font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <Check className="h-3 w-3" />
                  <span>Accept</span>
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  className="inline-flex h-6 items-center gap-1 rounded-md border border-neutral-300 bg-white px-2 text-[11px] font-medium text-neutral-700 transition-colors hover:border-rose-400 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                >
                  <X className="h-3 w-3" />
                  <span>Reject</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="resolved"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <span
                  className={cn(
                    "font-mono text-[11px] font-medium",
                    status === "accepted"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  )}
                >
                  {status === "accepted" ? "Accepted" : "Rejected"}
                </span>
                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay diff"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-600 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Diff lines */}
      <div
        key={replayKey}
        className={cn(
          "overflow-x-auto py-2 font-mono text-[11.5px] leading-6 transition-opacity",
          status === "rejected" && "opacity-45 line-through"
        )}
      >
        {lines.map((line, i) => (
          <motion.div
            key={`${replayKey}-${i}`}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.18, delay: i * 0.035, ease: [0.16, 1, 0.3, 1] }
            }
            className={cn(
              "flex min-w-max items-baseline px-3",
              line.type === "added" &&
                "bg-emerald-500/10 text-emerald-950 dark:bg-emerald-500/12 dark:text-emerald-200",
              line.type === "removed" &&
                "bg-rose-500/10 text-rose-950 dark:bg-rose-500/12 dark:text-rose-200",
              line.type === "context" && "text-neutral-600 dark:text-neutral-400"
            )}
          >
            <span className="mr-2 w-6 shrink-0 select-none text-right text-[10px] tabular-nums opacity-50">
              {line.oldLine ?? ""}
            </span>
            <span className="mr-2 w-6 shrink-0 select-none text-right text-[10px] tabular-nums opacity-50">
              {line.newLine ?? ""}
            </span>
            <span className="mr-2 w-3 shrink-0 select-none opacity-70">
              {line.type === "added" ? "+" : line.type === "removed" ? "−" : " "}
            </span>
            <span className="whitespace-pre">{line.code}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default StreamingDiffViewer;
