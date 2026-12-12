"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  processUrl,
  type UrlActionMode,
  type UrlProcessResult,
  type UrlScopeMode,
} from "./logic";

const TOOL_META = getToolBySlug("url-encoder")!;

interface UrlSettings {
  mode: UrlActionMode;
  scope: UrlScopeMode;
  plusAsSpace: boolean;
}

export default function UrlEncoderTool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<UrlActionMode>("decode");
  const [scope, setScope] = useState<UrlScopeMode>("component");
  const [plusAsSpace, setPlusAsSpace] = useState(true);
  const [result, setResult] = useState<UrlProcessResult | null>(null);

  const run = useCallback(() => {
    setResult(processUrl(input, { mode, scope, plusAsSpace }));
  }, [input, mode, scope, plusAsSpace]);

  useEffect(() => {
    const byteLen = new TextEncoder().encode(input).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) return;
    const timer = setTimeout(run, 150);
    return () => clearTimeout(timer);
  }, [input, run]);

  const handleSwap = useCallback(() => {
    if (!result?.ok) return;
    const nextMode: UrlActionMode = mode === "encode" ? "decode" : "encode";
    setMode(nextMode);
    if (result.output) setInput(result.output);
  }, [mode, result]);

  const settings = useMemo<UrlSettings>(
    () => ({ mode, scope, plusAsSpace }),
    [mode, scope, plusAsSpace]
  );

  const handleRestoreSettings = useCallback((saved: Partial<UrlSettings>) => {
    if (saved.mode === "encode" || saved.mode === "decode") setMode(saved.mode);
    if (saved.scope === "component" || saved.scope === "full") setScope(saved.scope);
    if (typeof saved.plusAsSpace === "boolean") setPlusAsSpace(saved.plusAsSpace);
  }, []);

  const optionsBar = (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Action mode"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["encode", "decode"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors",
              mode === m
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {m}
          </button>
        ))}
      </div>

      <div
        role="group"
        aria-label="Encoding scope"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        <button
          type="button"
          onClick={() => setScope("component")}
          aria-pressed={scope === "component"}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
            scope === "component"
              ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
              : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          )}
        >
          Component (encodeURIComponent)
        </button>
        <button
          type="button"
          onClick={() => setScope("full")}
          aria-pressed={scope === "full"}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
            scope === "full"
              ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
              : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          )}
        >
          Full URL (encodeURI)
        </button>
      </div>

      {mode === "decode" && scope === "component" && (
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
          <input
            type="checkbox"
            checked={plusAsSpace}
            onChange={(e) => setPlusAsSpace(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
          />
          <span>Treat + as space</span>
        </label>
      )}
    </div>
  );

  const hasQueryTable = Boolean(result?.ok && result.queryParams.length > 0);

  return (
    <ToolShell<UrlSettings>
      slug="url-encoder"
      input={input}
      onInputChange={setInput}
      output={result?.output ?? ""}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        if (ex.label === "Full Search URL") {
          setMode("decode");
          setScope("full");
        } else if (ex.label === "Query Value") {
          setMode("encode");
          setScope("component");
        } else {
          setMode("encode");
          setScope("full");
        }
        setInput(ex.input);
      }}
      onRun={run}
      onSwap={handleSwap}
      swapDisabled={!result?.ok || !result?.output}
      downloadFilename="url-output.txt"
      inputLabel="URL or Query Input"
      outputLabel={mode === "encode" ? "Encoded Output" : "Decoded Output"}
      inputPlaceholder="https://example.com/search?q=hello%20world&tag=ui"
      emptyHint="Paste a URL, query string, or component text on the left to encode, decode, and inspect query parameters."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderOutput={
        hasQueryTable
          ? () => (
              <div className="space-y-4">
                <textarea
                  readOnly
                  value={result?.output ?? ""}
                  aria-label="URL output"
                  className="min-h-[140px] w-full resize-y rounded-xl border border-black/10 bg-transparent p-3 font-mono text-[13px] leading-relaxed text-neutral-950 focus:outline-none dark:border-white/10 dark:text-neutral-100"
                />

                <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
                  <div className="border-b border-black/10 bg-neutral-50 px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400">
                    Parsed Query Parameters ({result!.queryParams.length})
                  </div>
                  <div className="max-h-60 overflow-auto">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="border-b border-black/[0.06] text-[11px] text-neutral-500 dark:border-white/[0.06] dark:text-neutral-400">
                        <tr>
                          <th className="px-3 py-2 font-medium">Key</th>
                          <th className="px-3 py-2 font-medium">Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
                        {result!.queryParams.map((param, idx) => (
                          <tr key={`${param.key}-${idx}`}>
                            <td className="px-3 py-2 align-top font-semibold text-neutral-950 dark:text-white">
                              {param.key}
                            </td>
                            <td className="break-all px-3 py-2 align-top text-neutral-600 dark:text-neutral-300">
                              {param.value || <span className="text-neutral-400">(empty)</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )
          : undefined
      }
    />
  );
}
