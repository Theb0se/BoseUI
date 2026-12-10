"use client";

import React, { useState } from "react";
import { useLocaleTime } from "../hooks/use-locale-time";

const PRESETS = [
  { label: "Local (Auto)", timeZone: undefined, locale: undefined },
  { label: "New York", timeZone: "America/New_York", locale: "en-US" },
  { label: "London", timeZone: "Europe/London", locale: "en-GB" },
  { label: "Tokyo", timeZone: "Asia/Tokyo", locale: "ja-JP" },
  { label: "Kolkata", timeZone: "Asia/Kolkata", locale: "en-IN" },
  { label: "UTC", timeZone: "UTC", locale: "en-GB" },
] as const;

export function UseLocaleTimeDemo() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [hour12, setHour12] = useState<boolean>(true);
  const preset = PRESETS[presetIdx];

  const { formatted, dateFormatted, timeZone, locale, isReady } = useLocaleTime({
    timeZone: preset.timeZone,
    locale: preset.locale,
    hour12,
  });

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {PRESETS.map((item, idx) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setPresetIdx(idx)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              presetIdx === idx
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-black"
                : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
            {isReady ? formatted : "--:--:--"}
          </span>
          <button
            type="button"
            onClick={() => setHour12((h) => !h)}
            className="rounded-md border border-neutral-200 px-2 py-0.5 font-mono text-[10px] text-neutral-600 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:text-neutral-400"
          >
            {hour12 ? "12h" : "24h"}
          </button>
        </div>

        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
          {isReady ? dateFormatted : "Loading local date..."}
        </p>

        <div className="mt-3 flex flex-wrap gap-2 border-t border-neutral-100 pt-2.5 font-mono text-[10px] text-neutral-500 dark:border-neutral-900">
          <span>TZ: {timeZone}</span>
          <span>·</span>
          <span>Locale: {locale}</span>
        </div>
      </div>
    </div>
  );
}
