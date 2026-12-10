"use client";

import React, { useEffect, useState } from "react";
import { useLatest } from "../hooks/use-latest";

export function UseLatestDemo() {
  const [count, setCount] = useState(0);
  const [ticks, setTicks] = useState(0);
  const latestCount = useLatest(count);

  useEffect(() => {
    const id = setInterval(() => {
      setTicks(latestCount.current);
    }, 1000);
    return () => clearInterval(id);
  }, [latestCount]);

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950">
        <div>
          <p className="text-xs font-medium text-neutral-900 dark:text-white">
            Live Counter: <span className="font-mono">{count}</span>
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
            Interval read via ref: {ticks}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCount((c) => c + 1)}
          className="rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          Increment
        </button>
      </div>
    </div>
  );
}
