"use client";

import React, { useState } from "react";
import { useControllableState } from "../hooks/use-controllable-state";

export function UseControllableStateDemo() {
  const [controlled, setControlled] = useState("Controlled");
  const [mode, setMode] = useState<"uncontrolled" | "controlled">("uncontrolled");
  const [value, setValue] = useControllableState({
    value: mode === "controlled" ? controlled : undefined,
    defaultValue: "Uncontrolled",
    onChange: mode === "controlled" ? setControlled : undefined,
  });

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex items-center gap-2">
        {(["uncontrolled", "controlled"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs capitalize transition-colors ${
              mode === m
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-black"
                : "border-neutral-200 bg-white text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="Controllable input"
        className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
      />
      <p className="font-mono text-[11px] text-neutral-500">
        Active value: &ldquo;{value}&rdquo;
      </p>
    </div>
  );
}
