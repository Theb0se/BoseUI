"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  processJson,
  type JsonIndent,
  type JsonMode,
  type JsonProcessResult,
} from "./logic";

const TOOL_META = getToolBySlug("json-formatter")!;

interface JsonSettings {
  mode: JsonMode;
  indent: JsonIndent;
  sortKeys: boolean;
  treeView: boolean;
}

const WORKER_SOURCE = `
function sortKeysDeep(value) {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    const out = {};
    const keys = Object.keys(value).sort((a, b) => a.localeCompare(b));
    for (const k of keys) out[k] = sortKeysDeep(value[k]);
    return out;
  }
  return value;
}
function offsetToLC(text, offset) {
  const c = Math.max(0, Math.min(offset, text.length));
  let line = 1, column = 1;
  for (let i = 0; i < c; i++) {
    if (text.charCodeAt(i) === 10) { line++; column = 1; } else { column++; }
  }
  return { line, column };
}
self.onmessage = function(e) {
  const { id, input, options } = e.data;
  const start = performance.now();
  const encoder = new TextEncoder();
  const inputBytes = encoder.encode(input).length;
  try {
    const raw = JSON.parse(input);
    const val = options.sortKeys ? sortKeysDeep(raw) : raw;
    const indentVal = options.indent === "tab" ? "\\t" : options.indent === "4" ? 4 : 2;
    const output = options.mode === "minify" ? JSON.stringify(val) : JSON.stringify(val, null, indentVal);
    const outputBytes = encoder.encode(output).length;
    const bytesSaved = options.mode === "minify" ? inputBytes - outputBytes : 0;
    const percentSaved = options.mode === "minify" && inputBytes > 0 ? Math.round((bytesSaved / inputBytes) * 1000) / 10 : 0;
    self.postMessage({
      id,
      result: {
        ok: true,
        output,
        inputBytes,
        outputBytes,
        bytesSaved,
        percentSaved,
        durationMs: Math.max(0, performance.now() - start),
      }
    });
  } catch (err) {
    const msg = err && err.message ? String(err.message) : "Invalid JSON";
    const lcMatch = msg.match(/line\\s+(\\d+)\\s+column\\s+(\\d+)/i);
    const posMatch = msg.match(/position\\s+(\\d+)/i);
    let line = 1, column = 1;
    if (lcMatch) { line = Number(lcMatch[1]); column = Number(lcMatch[2]); }
    else if (posMatch) { const lc = offsetToLC(input, Number(posMatch[1])); line = lc.line; column = lc.column; }
    self.postMessage({
      id,
      result: {
        ok: false,
        output: "",
        error: { message: msg, line, column },
        inputBytes,
        outputBytes: 0,
        bytesSaved: 0,
        percentSaved: 0,
        durationMs: Math.max(0, performance.now() - start),
      }
    });
  }
};
`;

function JsonTreeNode({
  name,
  value,
  depth = 0,
}: {
  name?: string;
  value: unknown;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(depth < 2);

  if (value === null || typeof value !== "object") {
    return (
      <div className="flex items-baseline gap-1.5 py-0.5 font-mono text-xs leading-relaxed">
        {name !== undefined && (
          <span className="text-neutral-700 dark:text-neutral-300">
            &quot;{name}&quot;:
          </span>
        )}
        <span
          className={cn(
            typeof value === "string"
              ? "text-neutral-600 dark:text-neutral-400"
              : "font-medium text-neutral-950 dark:text-white"
          )}
        >
          {JSON.stringify(value)}
        </span>
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const entries = isArray
    ? value.map((item, idx) => [String(idx), item] as const)
    : Object.entries(value as Record<string, unknown>);

  const openBracket = isArray ? "[" : "{";
  const closeBracket = isArray ? "]" : "}";

  return (
    <div className="font-mono text-xs leading-relaxed">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-left hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
      >
        {expanded ? (
          <ChevronDown className="h-3 w-3 shrink-0 text-neutral-500" />
        ) : (
          <ChevronRight className="h-3 w-3 shrink-0 text-neutral-500" />
        )}
        {name !== undefined && (
          <span className="text-neutral-700 dark:text-neutral-300">
            &quot;{name}&quot;:
          </span>
        )}
        <span className="text-neutral-500 dark:text-neutral-400">
          {openBracket}
          {!expanded && ` ${entries.length} ${entries.length === 1 ? "item" : "items"} ${closeBracket}`}
        </span>
      </button>

      {expanded && (
        <div className="ml-4 border-l border-black/10 pl-3 dark:border-white/10">
          {entries.length === 0 ? (
            <div className="py-0.5 text-neutral-400">(empty)</div>
          ) : (
            entries.map(([k, v]) => (
              <JsonTreeNode
                key={k}
                name={isArray ? undefined : k}
                value={v}
                depth={depth + 1}
              />
            ))
          )}
          <div className="py-0.5 text-neutral-500 dark:text-neutral-400">
            {closeBracket}
          </div>
        </div>
      )}
    </div>
  );
}

export default function JsonFormatterTool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<JsonMode>("format");
  const [indent, setIndent] = useState<JsonIndent>("2");
  const [sortKeys, setSortKeys] = useState(false);
  const [treeView, setTreeView] = useState(false);
  const [result, setResult] = useState<JsonProcessResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const workerReqIdRef = useRef(0);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const execute = useCallback(
    (source: string, opts: { mode: JsonMode; indent: JsonIndent; sortKeys: boolean }) => {
      const byteLen = new TextEncoder().encode(source).length;
      if (byteLen >= LARGE_INPUT_BYTE_LIMIT && typeof Worker !== "undefined") {
        setIsProcessing(true);
        if (!workerRef.current) {
          const blob = new Blob([WORKER_SOURCE], { type: "application/javascript" });
          const url = URL.createObjectURL(blob);
          workerRef.current = new Worker(url);
          URL.revokeObjectURL(url);
        }
        const reqId = ++workerReqIdRef.current;
        workerRef.current.onmessage = (e: MessageEvent<{ id: number; result: JsonProcessResult }>) => {
          if (e.data.id !== workerReqIdRef.current) return;
          setResult(e.data.result);
          setIsProcessing(false);
        };
        workerRef.current.postMessage({ id: reqId, input: source, options: opts });
        return;
      }

      const next = processJson(source, opts);
      setResult(next);
      setIsProcessing(false);
    },
    []
  );

  // Debounced live processing (skipped automatically for > 1 MB inputs)
  useEffect(() => {
    const byteLen = new TextEncoder().encode(input).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) {
      return;
    }
    const timer = setTimeout(() => {
      execute(input, { mode, indent, sortKeys });
    }, 150);
    return () => clearTimeout(timer);
  }, [input, mode, indent, sortKeys, execute]);

  const parsedForTree = useMemo(() => {
    if (!treeView || !result?.ok) return undefined;
    if (result.parsed !== undefined) return result.parsed;
    if (!result.output) return undefined;
    try {
      return JSON.parse(result.output);
    } catch {
      return undefined;
    }
  }, [treeView, result]);

  const settings = useMemo<JsonSettings>(
    () => ({ mode, indent, sortKeys, treeView }),
    [mode, indent, sortKeys, treeView]
  );

  const handleRestoreSettings = useCallback((saved: Partial<JsonSettings>) => {
    if (saved.mode === "format" || saved.mode === "minify" || saved.mode === "validate") {
      setMode(saved.mode);
    }
    if (saved.indent === "2" || saved.indent === "4" || saved.indent === "tab") {
      setIndent(saved.indent);
    }
    if (typeof saved.sortKeys === "boolean") setSortKeys(saved.sortKeys);
    if (typeof saved.treeView === "boolean") setTreeView(saved.treeView);
  }, []);

  const optionsBar = (
    <div className="flex flex-wrap items-center gap-3">
      {/* Mode selector */}
      <div
        role="group"
        aria-label="JSON mode"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["format", "minify", "validate"] as const).map((m) => (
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

      {/* Indent selector */}
      {mode !== "minify" && (
        <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
          <span>Indent</span>
          <select
            value={indent}
            onChange={(e) => setIndent(e.target.value as JsonIndent)}
            className="h-7 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>
        </label>
      )}

      {/* Sort Keys toggle */}
      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={sortKeys}
          onChange={(e) => setSortKeys(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>Sort keys</span>
      </label>

      {/* Tree View toggle */}
      <button
        type="button"
        onClick={() => setTreeView((t) => !t)}
        aria-pressed={treeView}
        className={cn(
          "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
          treeView
            ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-black"
            : "border-black/10 bg-white text-neutral-700 hover:border-black/25 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300"
        )}
      >
        Tree view
      </button>

      {/* Valid / Minify savings badge */}
      {result && input.trim() && result.ok && result.output && (
        <span className="ml-auto font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
          {mode === "minify" && result.bytesSaved > 0
            ? `Valid JSON · Saved ${result.bytesSaved.toLocaleString()} B (${result.percentSaved}%)`
            : "Valid JSON"}
        </span>
      )}
    </div>
  );

  return (
    <ToolShell<JsonSettings>
      slug="json-formatter"
      input={input}
      onInputChange={setInput}
      output={result?.output ?? ""}
      error={result?.error ?? null}
      durationMs={result?.durationMs ?? null}
      isProcessing={isProcessing}
      examples={TOOL_META.examples}
      onRun={() => execute(input, { mode, indent, sortKeys })}
      downloadFilename={mode === "minify" ? "formatted.min.json" : "formatted.json"}
      downloadMimeType="application/json;charset=utf-8"
      inputLabel="JSON Input"
      outputLabel={treeView ? "JSON Tree View" : "JSON Output"}
      inputPlaceholder='{"hello": "world"}'
      emptyHint="Paste JSON or drop a .json file on the left to format, validate, minify, or inspect its tree."
      acceptFileDrop
      fileDropLabel="Drop a .json file here or click Load file (read locally)"
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderOutput={
        treeView && result?.ok && parsedForTree !== undefined
          ? () => (
              <div className="max-h-[460px] overflow-auto">
                <JsonTreeNode value={parsedForTree} />
              </div>
            )
          : undefined
      }
    />
  );
}
