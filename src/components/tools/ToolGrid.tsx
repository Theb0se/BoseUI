import React from "react";
import { ToolCard } from "@/components/tools/ToolCard";
import type { ToolMeta } from "@/tools-lib/types";
import { cn } from "@/lib/utils";

export type ToolIconPreset = "mono" | "soft";

export const TOOL_GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-stretch";

export interface ToolGridProps {
  tools?: ToolMeta[];
  iconPreset?: ToolIconPreset;
  className?: string;
  children?: React.ReactNode;
}

export function ToolGrid({
  tools,
  iconPreset = "mono",
  className,
  children,
}: ToolGridProps) {
  return (
    <div
      data-icon-preset={iconPreset}
      className={cn(TOOL_GRID_CLASS, className)}
    >
      {children ??
        tools?.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
    </div>
  );
}
