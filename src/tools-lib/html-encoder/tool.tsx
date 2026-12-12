"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  processHtmlEntities,
  type HtmlEncodeScope,
  type HtmlEntityFormat,
  type HtmlMode,
  type HtmlProcessResult,
} from "./logic";

const TOOL_META = getToolBySlug("html-encoder")!;

interface HtmlSettings {
  mode: HtmlMode;
  scope: HtmlEncodeScope;
  entityFormat: HtmlEntityFormat;
}

export default function HtmlEncoderTool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<HtmlMode>("encode");
  const [scope, setScope] = useState<HtmlEncodeScope>("required");
  const [entityFormat, setEntityFormat] = useState<HtmlEntityFormat>("named");
  const [result, setResult] = useState<HtmlProcessResult | null>(null);

  const run = useCallback(() => {
    setResult(processHtmlEntities(input, { mode, scope, entityFormat }));
  }, [input, mode, scope, entityFormat]);

  useEffect(() => {
    const byteLen = new TextEncoder().encode(input).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) return;
    const timer = setTimeout(run, 150);
    return () => clearTimeout(timer);
  }, [input, run]);

  const handleSwap = useCallback(() => {
    const nextMode: HtmlMode = mode === "encode" ? "decode" : "encode";
    setMode(nextMode);
    if (result?.output) {
      setInput(result.output);
    }
  }, [mode, result]);

  const settings = useMemo<HtmlSettings>(
    () => ({ mode, scope, entityFormat }),
    [mode, scope, entityFormat]
  );

  const handleRestoreSettings = useCallback((saved: Partial<HtmlSettings>) => {
    if (saved.mode === "encode" || saved.mode === "decode") setMode(saved.mode);
    if (saved.scope === "required" || saved.scope === "non-ascii") setScope(saved.scope);
    if (
      saved.entityFormat === "named" ||
      saved.entityFormat === "decimal" ||
      saved.entityFormat === "hex"
    ) {
      setEntityFormat(saved.entityFormat);
    }
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="HTML entity mode"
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

      {mode === "encode" && (
        <>
          <div
            role="group"
            aria-label="Characters to encode"
            className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
          >
            <button
              type="button"
              onClick={() => setScope("required")}
              aria-pressed={scope === "required"}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                scope === "required"
                  ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              Required (&amp; &lt; &gt; &quot; &apos;)
            </button>
            <button
              type="button"
              onClick={() => setScope("non-ascii")}
              aria-pressed={scope === "non-ascii"}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                scope === "non-ascii"
                  ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              + All non-ASCII
            </button>
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
            <span>Format</span>
            <select
              value={entityFormat}
              onChange={(e) => setEntityFormat(e.target.value as HtmlEntityFormat)}
              className="h-7 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
            >
              <option value="named">Named (&amp;amp;)</option>
              <option value="decimal">Decimal (&amp;#38;)</option>
              <option value="hex">Hex (&amp;#x26;)</option>
            </select>
          </label>
        </>
      )}

      {result && input && (
        <span className="ml-auto font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
          {result.entitiesProcessed} {result.entitiesProcessed === 1 ? "entity" : "entities"}
        </span>
      )}
    </div>
  );

  return (
    <ToolShell<HtmlSettings>
      slug="html-encoder"
      input={input}
      onInputChange={setInput}
      output={result?.output ?? ""}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        if (ex.label.toLowerCase().includes("decode")) {
          setMode("decode");
        } else {
          setMode("encode");
          if (ex.label.toLowerCase().includes("unicode")) {
            setScope("non-ascii");
          } else {
            setScope("required");
          }
        }
        setInput(ex.input);
      }}
      onRun={run}
      onSwap={handleSwap}
      swapDisabled={!result?.output}
      securityNotice="XSS note: HTML entity escaping depends on context (HTML text vs attribute vs script/URL). This tool encodes/decodes entities and is not an HTML sanitizer."
      downloadFilename={mode === "encode" ? "encoded-html.txt" : "decoded-html.txt"}
      inputLabel={mode === "encode" ? "Raw Text / HTML" : "Encoded HTML Entities"}
      outputLabel={mode === "encode" ? "Encoded Entities" : "Decoded Text"}
      inputPlaceholder={
        mode === "encode"
          ? '<div class="note">5 < 10 & "café"</div>'
          : "&lt;div&gt;&amp;amp; &copy; &#128640;&lt;/div&gt;"
      }
      emptyHint="Paste HTML or entity-encoded text on the left to encode or decode entities locally."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
    />
  );
}
