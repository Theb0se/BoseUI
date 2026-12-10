"use client";

import React from "react";
import { useShare } from "../hooks/use-share";

export function UseShareDemo() {
  const { isSupported, status, share } = useShare();

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950">
        <div>
          <p className="text-xs font-medium text-neutral-900 dark:text-white">
            Share BoseUI
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
            Mode: {isSupported ? "Native Web Share" : "Clipboard Fallback"}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            void share({
              title: "BoseUI",
              text: "Motion components you own, not another npm dependency.",
              url: "https://boseui.site",
            })
          }
          className="rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-black"
        >
          {status === "copied"
            ? "Copied Link"
            : status === "shared"
              ? "Shared"
              : "Share"}
        </button>
      </div>
    </div>
  );
}
