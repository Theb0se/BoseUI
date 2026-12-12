"use client";

import React from "react";
import { Play } from "lucide-react";
import type { ToolExampleItem } from "@/tools-lib/types";

export function ToolExampleButton({
  slug,
  example,
}: {
  slug: string;
  example: ToolExampleItem;
}) {
  const handleLoad = () => {
    window.dispatchEvent(
      new CustomEvent("boseui:load-tool-example", {
        detail: { slug, example },
      })
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={handleLoad}
      className="group flex flex-col items-start justify-between rounded-xl border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 dark:border-neutral-800 dark:bg-[#0A0A0A] dark:hover:border-neutral-600 dark:focus-visible:ring-white"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="text-xs font-semibold text-neutral-950 dark:text-white">
          {example.label}
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-neutral-500 group-hover:text-neutral-950 dark:text-neutral-400 dark:group-hover:text-white">
          <Play className="h-2.5 w-2.5" />
          Load
        </span>
      </div>
      <pre className="mt-2 line-clamp-2 w-full overflow-hidden text-ellipsis whitespace-pre-wrap break-all font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
        {example.input}
      </pre>
    </button>
  );
}
