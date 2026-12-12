"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  generateRandomStrings,
  type RandomOutputFormat,
  type RandomStringResult,
} from "./logic";

const TOOL_META = getToolBySlug("random-string-generator")!;

interface RandomSettings {
  format: RandomOutputFormat;
  length: number;
  count: number;
  includeLowercase: boolean;
  includeUppercase: boolean;
  includeDigits: boolean;
  includeSymbols: boolean;
  excludeAmbiguous: boolean;
}

export default function RandomStringGeneratorTool() {
  const [format, setFormat] = useState<RandomOutputFormat>("base64url");
  const [length, setLength] = useState(32);
  const [count, setCount] = useState(5);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeDigits, setIncludeDigits] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [customCharset, setCustomCharset] = useState("");
  const [result, setResult] = useState<RandomStringResult | null>(null);

  const generate = useCallback(() => {
    setResult(
      generateRandomStrings({
        format,
        length,
        count,
        includeLowercase,
        includeUppercase,
        includeDigits,
        includeSymbols,
        excludeAmbiguous,
        customCharset,
      })
    );
  }, [
    format,
    length,
    count,
    includeLowercase,
    includeUppercase,
    includeDigits,
    includeSymbols,
    excludeAmbiguous,
    customCharset,
  ]);

  useEffect(() => {
    generate();
  }, [generate]);

  const settings = useMemo<RandomSettings>(
    () => ({
      format,
      length,
      count,
      includeLowercase,
      includeUppercase,
      includeDigits,
      includeSymbols,
      excludeAmbiguous,
    }),
    [
      format,
      length,
      count,
      includeLowercase,
      includeUppercase,
      includeDigits,
      includeSymbols,
      excludeAmbiguous,
    ]
  );

  const handleRestoreSettings = useCallback((saved: Partial<RandomSettings>) => {
    if (
      saved.format === "charset" ||
      saved.format === "hex" ||
      saved.format === "base64" ||
      saved.format === "base64url"
    ) {
      setFormat(saved.format);
    }
    if (typeof saved.length === "number" && saved.length >= 1 && saved.length <= 512) {
      setLength(Math.floor(saved.length));
    }
    if (typeof saved.count === "number" && saved.count >= 1 && saved.count <= 100) {
      setCount(Math.floor(saved.count));
    }
    if (typeof saved.includeLowercase === "boolean") setIncludeLowercase(saved.includeLowercase);
    if (typeof saved.includeUppercase === "boolean") setIncludeUppercase(saved.includeUppercase);
    if (typeof saved.includeDigits === "boolean") setIncludeDigits(saved.includeDigits);
    if (typeof saved.includeSymbols === "boolean") setIncludeSymbols(saved.includeSymbols);
    if (typeof saved.excludeAmbiguous === "boolean") setExcludeAmbiguous(saved.excludeAmbiguous);
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Output encoding format"
          className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
        >
          {(
            [
              { id: "base64url", label: "Base64URL" },
              { id: "hex", label: "Hex" },
              { id: "base64", label: "Base64" },
              { id: "charset", label: "Charset" },
            ] as const
          ).map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              onClick={() => setFormat(fmt.id)}
              aria-pressed={format === fmt.id}
              className={cn(
                "rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors",
                format === fmt.id
                  ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              {fmt.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-300">
          <span>{format === "charset" ? "Characters" : "Random bytes"}</span>
          <input
            type="number"
            min={1}
            max={512}
            value={length}
            onChange={(e) => {
              const v = Number.parseInt(e.target.value, 10);
              setLength(Number.isNaN(v) ? 16 : v);
            }}
            className="h-7 w-20 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
          />
        </label>

        <label className="inline-flex items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-300">
          <span>Count</span>
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => {
              const v = Number.parseInt(e.target.value, 10);
              setCount(Number.isNaN(v) ? 1 : v);
            }}
            className="h-7 w-16 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
          />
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

      {format === "charset" && (
        <div className="flex flex-wrap items-center gap-3 border-t border-black/[0.06] pt-2 dark:border-white/[0.06]">
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
            <input
              type="checkbox"
              checked={includeLowercase}
              onChange={(e) => setIncludeLowercase(e.target.checked)}
              disabled={customCharset.trim().length > 0}
              className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
            />
            <span>a-z</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
            <input
              type="checkbox"
              checked={includeUppercase}
              onChange={(e) => setIncludeUppercase(e.target.checked)}
              disabled={customCharset.trim().length > 0}
              className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
            />
            <span>A-Z</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
            <input
              type="checkbox"
              checked={includeDigits}
              onChange={(e) => setIncludeDigits(e.target.checked)}
              disabled={customCharset.trim().length > 0}
              className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
            />
            <span>0-9</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
            <input
              type="checkbox"
              checked={includeSymbols}
              onChange={(e) => setIncludeSymbols(e.target.checked)}
              disabled={customCharset.trim().length > 0}
              className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
            />
            <span>Symbols</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
            <input
              type="checkbox"
              checked={excludeAmbiguous}
              onChange={(e) => setExcludeAmbiguous(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
            />
            <span>Exclude 0/O/1/l/I</span>
          </label>
          <input
            type="text"
            value={customCharset}
            onChange={(e) => setCustomCharset(e.target.value)}
            placeholder="Optional custom charset override..."
            aria-label="Custom character set"
            className="h-7 min-w-[200px] flex-1 rounded-md border border-black/10 bg-white px-2.5 font-mono text-xs text-neutral-950 placeholder:text-neutral-400 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
          />
        </div>
      )}
    </div>
  );

  return (
    <ToolShell<RandomSettings>
      slug="random-string-generator"
      input=""
      onInputChange={() => {}}
      output={result?.output ?? ""}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        if (ex.input.includes("format=base64url")) setFormat("base64url");
        else if (ex.input.includes("format=hex")) setFormat("hex");
        else if (ex.input.includes("format=charset")) setFormat("charset");
        const bytesMatch = ex.input.match(/bytes=(\d+)/);
        const lenMatch = ex.input.match(/length=(\d+)/);
        const cntMatch = ex.input.match(/count=(\d+)/);
        if (bytesMatch) setLength(Number(bytesMatch[1]));
        if (lenMatch) setLength(Number(lenMatch[1]));
        if (cntMatch) setCount(Number(cntMatch[1]));
      }}
      onRun={generate}
      hideInputPane
      disablePersistence
      disableInputShare
      securityNotice="Generated with crypto.getRandomValues in memory only. Keys are never logged, saved, or uploaded."
      downloadFilename={`secrets-${format}.txt`}
      outputLabel={`Generated ${format.toUpperCase()} (${result?.values.length ?? 0})`}
      emptyHint="Click Generate to create cryptographically random strings or keys locally."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
    />
  );
}
