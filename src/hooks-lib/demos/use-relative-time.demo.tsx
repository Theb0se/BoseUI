"use client";

import React, { useMemo, useState } from "react";
import { useRelativeTime } from "../hooks/use-relative-time";

const OFFSETS = [
  { label: "10s ago", ms: -10_000 },
  { label: "5m ago", ms: -5 * 60_000 },
  { label: "2h ago", ms: -2 * 3_600_000 },
  { label: "1d ago", ms: -24 * 3_600_000 },
  { label: "In 15m", ms: 15 * 60_000 },
] as const;

export function UseRelativeTimeDemo() {
  const [offsetIdx, setOffsetIdx] = useState(0);
  const [style, setStyle] = useState<"long" | "short">("long");
  const [anchor, setAnchor] = useState(() => Date.now());

  const targetDate = useMemo(
    () => new Date(anchor + OFFSETS[offsetIdx].ms),
    [anchor, offsetIdx]
  );

  const { formatted, locale, isReady } = useRelativeTime(targetDate, {
    style,
    numeric: "auto",
  });

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {OFFSETS.map((item, idx) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              setAnchor(Date.now());
              setOffsetIdx(idx);
            }}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              offsetIdx === idx
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-black"
                : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
        <div>
          <p className="text-lg font-semibold text-neutral-950 dark:text-white">
            {isReady ? formatted : "—"}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
            Locale: {locale} · Style: {style}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setStyle((s) => (s === "long" ? "short" : "long"))}
          className="rounded-md border border-neutral-200 px-2.5 py-1 font-mono text-[10px] uppercase text-neutral-600 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:text-neutral-400"
        >
          {style}
        </button>
      </div>
    </div>
  );
}
