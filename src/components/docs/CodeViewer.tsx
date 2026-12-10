"use client";

import React, { useState } from "react";
import { Check, Copy, FileCode2 } from "lucide-react";
import posthog from "posthog-js";
import { cn, copyToClipboard } from "@/lib/utils";

export interface CodeViewerProps {
  code: string;
  filename?: string;
  language?: string;
  maxHeight?: string;
  embedded?: boolean;
  className?: string;
}

const COLLAPSE_THRESHOLD = 28;

const KEYWORD_SET = new Set([
  "import",
  "from",
  "export",
  "default",
  "function",
  "const",
  "let",
  "var",
  "return",
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "break",
  "type",
  "interface",
  "extends",
  "implements",
  "async",
  "await",
  "new",
  "true",
  "false",
  "null",
  "undefined",
  "as",
  "in",
  "of",
]);

function renderMonochromeLine(line: string): React.ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
    return <span className="text-black/40 dark:text-white/40">{line}</span>;
  }

  const tokens = line.split(/(\s+|"[^"]*"|'[^']*'|`[^`]*`|[{}()[\].,:;=<>/+\-*!&|?]+)/g);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (
      (tok.startsWith('"') && tok.endsWith('"')) ||
      (tok.startsWith("'") && tok.endsWith("'")) ||
      (tok.startsWith("`") && tok.endsWith("`"))
    ) {
      return (
        <span key={i} className="text-black/70 dark:text-white/70">
          {tok}
        </span>
      );
    }
    if (KEYWORD_SET.has(tok)) {
      return (
        <span key={i} className="font-medium text-black dark:text-white">
          {tok}
        </span>
      );
    }
    if (/^[{}()[\].,:;=<>/+\-*!&|?]+$/.test(tok)) {
      return (
        <span key={i} className="text-black/50 dark:text-white/50">
          {tok}
        </span>
      );
    }
    return (
      <span key={i} className="text-black/85 dark:text-white/85">
        {tok}
      </span>
    );
  });
}

export function CodeViewer({
  code,
  filename = "component.tsx",
  language = "tsx",
  maxHeight = "480px",
  embedded = false,
  className,
}: CodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      posthog.capture("code_snippet_copied", { filename, language });
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const lines = code.trimEnd().split("\n");
  const isCollapsible = lines.length > COLLAPSE_THRESHOLD;
  const visibleLines = isCollapsible && !expanded ? lines.slice(0, COLLAPSE_THRESHOLD) : lines;

  return (
    <div
      className={cn(
        embedded
          ? "overflow-hidden bg-transparent"
          : "overflow-hidden rounded-xl border border-black/10 bg-white transition-colors duration-150 hover:border-black/20 dark:border-white/10 dark:bg-black dark:hover:border-white/20 sm:rounded-2xl",
        className
      )}
    >
      {/* Thin filename row */}
      <div className="flex h-10 items-center justify-between border-b border-black/10 px-4 dark:border-white/10">
        <div className="flex min-w-0 items-center gap-2 text-black/60 dark:text-white/60">
          <FileCode2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate font-mono text-xs">{filename}</span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-black/60 transition-colors duration-150 hover:bg-black/[0.05] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:text-white/60 dark:hover:bg-white/[0.07] dark:hover:text-white dark:focus-visible:ring-white/40 sm:h-8 sm:w-8"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>

      {/* Code table */}
      <div className="relative">
        <div
          style={expanded || !isCollapsible ? { maxHeight } : undefined}
          className="overflow-x-auto overflow-y-auto px-4 py-3.5 font-mono text-[13px] leading-[1.7]"
        >
          <table className="w-full border-collapse">
            <tbody>
              {visibleLines.map((line, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03]"
                >
                  <td className="w-10 select-none pr-4 text-right font-mono text-[11px] tabular-nums text-black/30 dark:text-white/30">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre">
                    {line ? renderMonochromeLine(line) : " "}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {isCollapsible && !expanded && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/80 to-transparent dark:from-black dark:via-black/80" />
        )}
      </div>

      {isCollapsible && (
        <div className="flex justify-center border-t border-black/10 py-2 dark:border-white/10">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="rounded-lg px-3 py-1 font-sans text-xs font-medium text-black/60 transition-colors duration-150 hover:bg-black/[0.05] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:text-white/60 dark:hover:bg-white/[0.07] dark:hover:text-white dark:focus-visible:ring-white/40"
          >
            {expanded ? "Collapse" : `Expand (${lines.length} lines)`}
          </button>
        </div>
      )}
    </div>
  );
}
