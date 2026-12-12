"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  generateUuidBatch,
  type UuidBatchResult,
  type UuidVersion,
} from "./logic";

const TOOL_META = getToolBySlug("uuid-generator")!;

interface UuidSettings {
  version: UuidVersion;
  count: number;
  uppercase: boolean;
  noHyphens: boolean;
}

export default function UuidGeneratorTool() {
  const [version, setVersion] = useState<UuidVersion>("v7");
  const [count, setCount] = useState<number>(5);
  const [uppercase, setUppercase] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [result, setResult] = useState<UuidBatchResult | null>(null);

  const generate = useCallback(() => {
    setResult(generateUuidBatch({ version, count, uppercase, noHyphens }));
  }, [version, count, uppercase, noHyphens]);

  useEffect(() => {
    generate();
  }, [generate]);

  const settings = useMemo<UuidSettings>(
    () => ({ version, count, uppercase, noHyphens }),
    [version, count, uppercase, noHyphens]
  );

  const handleRestoreSettings = useCallback((saved: Partial<UuidSettings>) => {
    if (saved.version === "v4" || saved.version === "v7") setVersion(saved.version);
    if (typeof saved.count === "number" && saved.count >= 1 && saved.count <= 1000) {
      setCount(Math.floor(saved.count));
    }
    if (typeof saved.uppercase === "boolean") setUppercase(saved.uppercase);
    if (typeof saved.noHyphens === "boolean") setNoHyphens(saved.noHyphens);
  }, []);

  const optionsBar = (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="UUID version"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["v7", "v4"] as const).map((ver) => (
          <button
            key={ver}
            type="button"
            onClick={() => setVersion(ver)}
            aria-pressed={version === ver}
            className={cn(
              "rounded-md px-2.5 py-1 font-mono text-xs font-medium uppercase transition-colors",
              version === ver
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            UUID {ver}
          </button>
        ))}
      </div>

      <label className="inline-flex items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-300">
        <span>Count</span>
        <input
          type="number"
          min={1}
          max={1000}
          value={count}
          onChange={(e) => {
            const parsed = Number.parseInt(e.target.value, 10);
            setCount(Number.isNaN(parsed) ? 1 : parsed);
          }}
          className="h-7 w-20 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        />
      </label>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={uppercase}
          onChange={(e) => setUppercase(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>Uppercase</span>
      </label>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={noHyphens}
          onChange={(e) => setNoHyphens(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>No hyphens</span>
      </label>

      <button
        type="button"
        onClick={generate}
        className="ml-auto inline-flex h-7 items-center gap-1.5 rounded-lg bg-neutral-950 px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
      >
        <RefreshCw className="h-3 w-3" />
        <span>Generate</span>
      </button>
    </div>
  );

  return (
    <ToolShell<UuidSettings>
      slug="uuid-generator"
      input=""
      onInputChange={() => {}}
      output={result?.output ?? ""}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        if (ex.input.includes("version=v4")) setVersion("v4");
        if (ex.input.includes("version=v7")) setVersion("v7");
        const countMatch = ex.input.match(/count=(\d+)/);
        if (countMatch) setCount(Number(countMatch[1]));
        setUppercase(ex.input.includes("uppercase=true"));
        setNoHyphens(ex.input.includes("noHyphens=true"));
      }}
      onRun={generate}
      hideInputPane
      disablePersistence
      disableInputShare
      downloadFilename={`uuids-${version}.txt`}
      outputLabel={`Generated UUID ${version.toUpperCase()} (${result?.uuids.length ?? 0})`}
      emptyHint="Click Generate to create cryptographically random UUIDs in your browser."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
    />
  );
}
