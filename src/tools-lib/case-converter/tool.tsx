"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn, copyToClipboard } from "@/lib/utils";
import {
  CASE_FORMATS,
  convertCaseText,
  type CaseConvertResult,
  type CaseFormat,
} from "./logic";

const TOOL_META = getToolBySlug("case-converter")!;

interface CaseSettings {
  format: CaseFormat;
}

export default function CaseConverterTool() {
  const [input, setInput] = useState("");
  const [format, setFormat] = useState<CaseFormat>("camelCase");
  const [result, setResult] = useState<CaseConvertResult | null>(null);
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  const run = useCallback(() => {
    setResult(convertCaseText(input, format));
  }, [input, format]);

  useEffect(() => {
    const byteLen = new TextEncoder().encode(input).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) return;
    const timer = setTimeout(run, 150);
    return () => clearTimeout(timer);
  }, [input, run]);

  const settings = useMemo<CaseSettings>(() => ({ format }), [format]);

  const handleRestoreSettings = useCallback((saved: Partial<CaseSettings>) => {
    if (saved.format && CASE_FORMATS.includes(saved.format)) {
      setFormat(saved.format);
    }
  }, []);

  const optionsBar = (
    <div className="flex flex-wrap items-center gap-1.5">
      {CASE_FORMATS.map((fmt) => (
        <button
          key={fmt}
          type="button"
          onClick={() => setFormat(fmt)}
          aria-pressed={format === fmt}
          className={cn(
            "rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors",
            format === fmt
              ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-black"
              : "border-black/10 bg-white text-neutral-600 hover:border-black/25 hover:text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-white/25 dark:hover:text-white"
          )}
        >
          {fmt}
        </button>
      ))}
    </div>
  );

  return (
    <ToolShell<CaseSettings>
      slug="case-converter"
      input={input}
      onInputChange={setInput}
      output={result?.output ?? ""}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onRun={run}
      downloadFilename={`converted-${format}.txt`}
      inputLabel="Input Text (Single or Multi-line)"
      outputLabel={`All Formats (${format} active for Copy)`}
      inputPlaceholder="getHTTPResponseCode or Café & Crème Brûlée..."
      emptyHint="Type identifiers or headings on the left to convert across all 9 casing and slug formats."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderOutput={() => (
        <div className="divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10 dark:divide-white/[0.06] dark:border-white/10">
          {CASE_FORMATS.map((fmt) => {
            const val = result?.allFormats[fmt] ?? "";
            const isSelected = fmt === format;

            return (
              <div
                key={fmt}
                className={cn(
                  "flex items-center justify-between gap-3 px-3.5 py-2.5",
                  isSelected && "bg-neutral-50/90 dark:bg-neutral-900/50"
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                      {fmt}
                    </span>
                    {isSelected && (
                      <span className="rounded border border-black/15 px-1 py-px font-mono text-[9px] uppercase text-neutral-800 dark:border-white/15 dark:text-neutral-200">
                        Active
                      </span>
                    )}
                  </div>
                  <pre className="mt-0.5 whitespace-pre-wrap break-all font-mono text-xs text-neutral-950 dark:text-white">
                    {val}
                  </pre>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyToClipboard(val);
                    if (ok) {
                      setCopiedFormat(fmt);
                      setTimeout(() => setCopiedFormat(null), 1400);
                    }
                  }}
                  aria-label={`Copy ${fmt}`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-black/10 text-neutral-500 transition-colors hover:border-black/25 hover:text-neutral-950 dark:border-white/10 dark:text-neutral-400 dark:hover:border-white/25 dark:hover:text-white"
                >
                  {copiedFormat === fmt ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    />
  );
}
