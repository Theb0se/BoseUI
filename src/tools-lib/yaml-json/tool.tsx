"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  convertYamlJson,
  type YamlJsonMode,
  type YamlJsonResult,
} from "./logic";

const TOOL_META = getToolBySlug("yaml-json")!;

interface YamlJsonSettings {
  mode: YamlJsonMode;
  indent: 2 | 4;
  sortKeys: boolean;
}

export default function YamlJsonTool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<YamlJsonMode>("yaml-to-json");
  const [indent, setIndent] = useState<2 | 4>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [result, setResult] = useState<YamlJsonResult | null>(null);

  const run = useCallback(() => {
    setResult(convertYamlJson(input, { mode, indent, sortKeys }));
  }, [input, mode, indent, sortKeys]);

  useEffect(() => {
    const byteLen = new TextEncoder().encode(input).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) return;
    const timer = setTimeout(run, 150);
    return () => clearTimeout(timer);
  }, [input, run]);

  const handleSwap = useCallback(() => {
    if (!result?.ok || !result.output) return;
    setMode((m) => (m === "yaml-to-json" ? "json-to-yaml" : "yaml-to-json"));
    setInput(result.output);
  }, [result]);

  const settings = useMemo<YamlJsonSettings>(
    () => ({ mode, indent, sortKeys }),
    [mode, indent, sortKeys]
  );

  const handleRestoreSettings = useCallback((saved: Partial<YamlJsonSettings>) => {
    if (saved.mode === "yaml-to-json" || saved.mode === "json-to-yaml") {
      setMode(saved.mode);
    }
    if (saved.indent === 2 || saved.indent === 4) setIndent(saved.indent);
    if (typeof saved.sortKeys === "boolean") setSortKeys(saved.sortKeys);
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Conversion direction"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        <button
          type="button"
          onClick={() => setMode("yaml-to-json")}
          aria-pressed={mode === "yaml-to-json"}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
            mode === "yaml-to-json"
              ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
              : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          )}
        >
          YAML → JSON
        </button>
        <button
          type="button"
          onClick={() => setMode("json-to-yaml")}
          aria-pressed={mode === "json-to-yaml"}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
            mode === "json-to-yaml"
              ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
              : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          )}
        >
          JSON → YAML
        </button>
      </div>

      <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
        <span>Indent</span>
        <select
          value={indent}
          onChange={(e) => setIndent(Number(e.target.value) === 4 ? 4 : 2)}
          className="h-7 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        >
          <option value={2}>2 spaces</option>
          <option value={4}>4 spaces</option>
        </select>
      </label>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={sortKeys}
          onChange={(e) => setSortKeys(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>Sort keys</span>
      </label>

      {result?.ok && result.documentCount > 1 && (
        <span className="ml-auto font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
          {result.documentCount} YAML documents → JSON array
        </span>
      )}
    </div>
  );

  return (
    <ToolShell<YamlJsonSettings>
      slug="yaml-json"
      input={input}
      onInputChange={setInput}
      output={result?.output ?? ""}
      error={result?.error ?? null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        if (ex.label.toLowerCase().includes("json")) setMode("json-to-yaml");
        else setMode("yaml-to-json");
        setInput(ex.input);
      }}
      onRun={run}
      onSwap={handleSwap}
      swapDisabled={!result?.ok || !result.output}
      securityNotice="Lossy conversion note: JSON has no native comments or YAML aliases — converting YAML to JSON drops comments and expands anchors."
      downloadFilename={mode === "yaml-to-json" ? "converted.json" : "converted.yaml"}
      inputLabel={mode === "yaml-to-json" ? "YAML Input" : "JSON Input"}
      outputLabel={mode === "yaml-to-json" ? "JSON Output" : "YAML Output"}
      inputPlaceholder={
        mode === "yaml-to-json"
          ? "name: boseui\nversion: 2\n---"
          : '{"name": "boseui", "version": 2}'
      }
      emptyHint="Paste YAML or JSON on the left to convert cleanly in your browser."
      acceptFileDrop
      fileDropLabel="Drop a .yaml, .yml, or .json file here (parsed locally)"
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
    />
  );
}
