import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getToolIcon } from "@/tools-lib/icons";
import { getToolBadge } from "@/tools-lib/registry";
import type { ToolMeta } from "@/tools-lib/types";

export interface ToolCardProps {
  tool: ToolMeta;
}

export function ToolCard({ tool }: ToolCardProps) {
  const Icon = getToolIcon(tool.icon);
  const badgeText = getToolBadge(tool);

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group tool-card flex h-full min-h-[152px] flex-col justify-between rounded-[16px] border p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--foreground)/0.6)] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))]"
    >
      {/* Top row: 40x40 icon tile + badge or arrow */}
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]"
          style={{
            backgroundColor: "var(--tool-icon-bg)",
            color: "var(--tool-icon-fg)",
          }}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        {badgeText ? (
          <span
            className="inline-flex shrink-0 items-center rounded-[6px] border border-black/10 px-[6px] py-[2px] font-mono text-[11px] leading-[1.35] dark:border-white/10"
            style={{
              backgroundColor: "var(--tool-badge-bg)",
              color: "var(--tool-badge-fg)",
            }}
          >
            {badgeText}
          </span>
        ) : (
          <ArrowUpRight
            aria-hidden="true"
            className="tool-card-arrow h-4 w-4 shrink-0 text-[hsl(var(--foreground))]"
          />
        )}
      </div>

      {/* Bottom block: Title + 2-line muted description */}
      <div className="mt-5 flex flex-col gap-1">
        <h2
          className="truncate font-sans text-[16px] font-semibold leading-[1.3] tracking-tight"
          style={{ color: "var(--tool-title)" }}
        >
          {tool.name}
        </h2>
        <p
          className="line-clamp-2 font-sans text-[14px] leading-[1.45]"
          style={{ color: "var(--tool-desc)" }}
        >
          {tool.shortDescription}
        </p>
      </div>
    </Link>
  );
}
