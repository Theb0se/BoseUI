"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  jsonToTypeScript,
  type JsonToTsResult,
  type TsDeclarationKind,
} from "./logic";

const TOOL_META = getToolBySlug("json-to-typescript")!;

interface JsonToTsSettings {
  rootName: string;
  declarationKind: TsDeclarationKind;
  useExport: boolean;
  readonlyProps: boolean;
  allOptional: boolean;
}

export default function JsonToTypeScriptTool() {
  const [input, setInput] = useState("");
  const [rootName, setRootName] = useState("RootConfig");
  const [declarationKind, setDeclarationKind] =
    useState<TsDeclarationKind>("interface");
  const [useExport, setUseExport] = useState(true);
  const [readonlyProps, setReadonlyProps] = useState(false);
  const [allOptional, setAllOptional] = useState(false);
  const [result, setResult] = useState<JsonToTsResult | null>(null);

  const run = useCallback(() => {
    setResult(
      jsonToTypeScript(input, {
        rootName,
        declarationKind,
        useExport,
        readonlyProps,
        allOptional,
      })
    );
  }, [input, rootName, declarationKind, useExport, readonlyProps, allOptional]);

  useEffect(() => {
    const byteLen = new TextEncoder().encode(input).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) return;
    const timer = setTimeout(run, 150);
    return () => clearTimeout(timer);
  }, [input, run]);

  const settings = useMemo<JsonToTsSettings>(
    () => ({ rootName, declarationKind, useExport, readonlyProps, allOptional }),
    [rootName, declarationKind, useExport, readonlyProps, allOptional]
  );

  const handleRestoreSettings = useCallback((saved: Partial<JsonToTsSettings>) => {
    if (typeof saved.rootName === "string") setRootName(saved.rootName);
    if (saved.declarationKind === "interface" || saved.declarationKind === "type") {
      setDeclarationKind(saved.declarationKind);
    }
    if (typeof saved.useExport === "boolean") setUseExport(saved.useExport);
    if (typeof saved.readonlyProps === "boolean") setReadonlyProps(saved.readonlyProps);
    if (typeof saved.allOptional === "boolean") setAllOptional(saved.allOptional);
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Declaration kind"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["interface", "type"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => setDeclarationKind(kind)}
            aria-pressed={declarationKind === kind}
            className={cn(
              "rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors",
              declarationKind === kind
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {kind}
          </button>
        ))}
      </div>

      <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
        <span>Root name</span>
        <input
          type="text"
          value={rootName}
          onChange={(e) => setRootName(e.target.value)}
          className="h-7 w-32 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        />
      </label>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={useExport}
          onChange={(e) => setUseExport(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>export</span>
      </label>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={readonlyProps}
          onChange={(e) => setReadonlyProps(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>readonly</span>
      </label>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={allOptional}
          onChange={(e) => setAllOptional(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>All optional (?)</span>
      </label>
    </div>
  );

  return (
    <ToolShell<JsonToTsSettings>
      slug="json-to-typescript"
      input={input}
      onInputChange={setInput}
      output={result?.output ?? ""}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onRun={run}
      downloadFilename="types.ts"
      inputLabel="JSON Sample Input"
      outputLabel="TypeScript Definitions"
      inputPlaceholder='{"id": 1, "name": "BoseUI", "tags": ["react", "motion"]}'
      emptyHint="Paste a JSON sample on the left to generate TypeScript interfaces or type aliases."
      securityNotice={
        result?.arrayShapeDiffers
          ? "Types are inferred from this JSON sample only. Array items had differing object keys—missing keys were marked optional (?)."
          : "Types are inferred from this JSON sample only; optional fields or union variants absent from the sample will not appear."
      }
      acceptFileDrop
      fileDropLabel="Drop a .json file here to infer TypeScript types locally"
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
    />
  );
}
