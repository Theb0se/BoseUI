"use client";

import React from "react";
import { useStreamingText } from "../hooks/use-streaming-text";

const SAMPLE_TEXT =
  "Motion components you own, not another npm dependency. Install directly via the shadcn CLI and customize every spring.";

export function UseStreamingTextDemo() {
  const { displayed, isStreaming, flush, replay } = useStreamingText({
    text: SAMPLE_TEXT,
    intervalMs: 22,
    stepSize: 2,
  });

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="min-h-[84px] rounded-xl border border-neutral-200 bg-white p-4 text-sm leading-relaxed text-neutral-800 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200">
        {displayed}
        {isStreaming && (
          <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-neutral-900 align-middle dark:bg-white" />
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={replay}
          className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-900"
        >
          Replay
        </button>
        <button
          type="button"
          onClick={flush}
          disabled={!isStreaming}
          className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-900"
        >
          Flush
        </button>
      </div>
    </div>
  );
}
