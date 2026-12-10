"use client";

import React from "react";
import { useWakeLock } from "../hooks/use-wake-lock";

export function UseWakeLockDemo() {
  const { isSupported, isActive, error, request, release } = useWakeLock();

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950">
        <div>
          <p className="text-xs font-medium text-neutral-900 dark:text-white">
            Screen Wake Lock
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
            Status: {isActive ? "Active (awake)" : "Released"}
          </p>
        </div>

        <button
          type="button"
          disabled={!isSupported}
          onClick={() => (isActive ? void release() : void request())}
          className="rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40 dark:bg-white dark:text-black"
        >
          {isActive ? "Release" : "Keep Awake"}
        </button>
      </div>
      {error && <p className="font-mono text-[11px] text-neutral-500">{error}</p>}
    </div>
  );
}
