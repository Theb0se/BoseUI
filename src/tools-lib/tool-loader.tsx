"use client";

import React from "react";
import dynamic from "next/dynamic";

function ToolLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading tool workspace"
      className="min-h-[460px] animate-pulse rounded-2xl border border-black/10 bg-neutral-50/50 p-6 dark:border-white/10 dark:bg-neutral-950/60"
    >
      <div className="h-8 w-64 rounded-lg bg-black/[0.06] dark:bg-white/[0.06]" />
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-80 rounded-xl bg-black/[0.04] dark:bg-white/[0.04]" />
        <div className="h-80 rounded-xl bg-black/[0.04] dark:bg-white/[0.04]" />
      </div>
    </div>
  );
}

const TOOL_COMPONENTS: Record<string, React.ComponentType> = {
  "json-formatter": dynamic(
    () => import("@/tools-lib/json-formatter/tool"),
    { loading: () => <ToolLoadingSkeleton /> }
  ),
  base64: dynamic(() => import("@/tools-lib/base64/tool"), {
    loading: () => <ToolLoadingSkeleton />,
  }),
  "url-encoder": dynamic(() => import("@/tools-lib/url-encoder/tool"), {
    loading: () => <ToolLoadingSkeleton />,
  }),
  "uuid-generator": dynamic(() => import("@/tools-lib/uuid-generator/tool"), {
    loading: () => <ToolLoadingSkeleton />,
  }),
  "timestamp-converter": dynamic(
    () => import("@/tools-lib/timestamp-converter/tool"),
    { loading: () => <ToolLoadingSkeleton /> }
  ),
  "hash-generator": dynamic(() => import("@/tools-lib/hash-generator/tool"), {
    loading: () => <ToolLoadingSkeleton />,
  }),
  "case-converter": dynamic(() => import("@/tools-lib/case-converter/tool"), {
    loading: () => <ToolLoadingSkeleton />,
  }),
  "px-rem-converter": dynamic(
    () => import("@/tools-lib/px-rem-converter/tool"),
    { loading: () => <ToolLoadingSkeleton /> }
  ),
  "color-converter": dynamic(
    () => import("@/tools-lib/color-converter/tool"),
    { loading: () => <ToolLoadingSkeleton /> }
  ),
  "regex-tester": dynamic(() => import("@/tools-lib/regex-tester/tool"), {
    loading: () => <ToolLoadingSkeleton />,
  }),
  "random-string-generator": dynamic(
    () => import("@/tools-lib/random-string-generator/tool"),
    { loading: () => <ToolLoadingSkeleton /> }
  ),
  "jwt-decoder": dynamic(() => import("@/tools-lib/jwt-decoder/tool"), {
    loading: () => <ToolLoadingSkeleton />,
  }),
};

export function ToolRenderer({ slug }: { slug: string }) {
  const ToolComponent = TOOL_COMPONENTS[slug];
  if (!ToolComponent) {
    return (
      <div className="rounded-2xl border border-black/10 p-8 text-center text-sm text-neutral-500 dark:border-white/10 dark:text-neutral-400">
        Tool implementation not found for &ldquo;{slug}&rdquo;.
      </div>
    );
  }
  return <ToolComponent />;
}
