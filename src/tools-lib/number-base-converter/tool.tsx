"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn, copyToClipboard } from "@/lib/utils";
import {
  convertNumberBase,
  type BaseConvertResult,
  type GroupingMode,
} from "./logic";

const TOOL_META = getToolBySlug("number-base-converter")!;

interface BaseSettings {
  sourceBase: number;
  customTargetBase: number;
  grouping: GroupingMode;
  includePrefix: boolean;
}

export default function NumberBaseConverterTool() {
  const [input, setInput] = useState("255");
  const [sourceBase, setSourceBase] = useState(10);
  const [customTargetBase, setCustomTargetBase] = useState(36);
  const [grouping, setGrouping] = useState<GroupingMode>("4bit");
  const [includePrefix, setIncludePrefix] = useState(true);
  const [result, setResult] = useState<BaseConvertResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const run = useCallback(() => {
    setResult(
      convertNumberBase(input, {
        sourceBase,
        customTargetBase,
        grouping,
        includePrefix,
      })
    );
  }, [input, sourceBase, customTargetBase, grouping, includePrefix]);

  useEffect(() => {
    const timer = setTimeout(run, 100);
    return () => clearTimeout(timer);
  }, [run]);

  const settings = useMemo<BaseSettings>(
    () => ({ sourceBase, customTargetBase, grouping, includePrefix }),
    [sourceBase, customTargetBase, grouping, includePrefix]
  );

  const handleRestoreSettings = useCallback((saved: Partial<BaseSettings>) => {
    if (typeof saved.sourceBase === "number" && saved.sourceBase >= 2 && saved.sourceBase <= 36) {
      setSourceBase(Math.floor(saved.sourceBase));
    }
    if (
      typeof saved.customTargetBase === "number" &&
      saved.customTargetBase >= 2 &&
      saved.customTargetBase <= 36
    ) {
      setCustomTargetBase(Math.floor(saved.customTargetBase));
    }
    if (
      saved.grouping === "none" ||
      saved.grouping === "4bit" ||
      saved.grouping === "byte"
    ) {
      setGrouping(saved.grouping);
    }
    if (typeof saved.includePrefix === "boolean") setIncludePrefix(saved.includePrefix);
  }, []);

  const handleCopy = async (label: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 1400);
    }
  };

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Digit grouping"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(
          [
            { id: "none", label: "No grouping" },
            { id: "4bit", label: "4-bit" },
            { id: "byte", label: "Byte (8-bit)" },
          ] as const
        ).map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGrouping(g.id)}
            aria-pressed={grouping === g.id}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              grouping === g.id
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {g.label}
          </button>
        ))}
      </div>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={includePrefix}
          onChange={(e) => setIncludePrefix(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>Prefixes (0b / 0o / 0x)</span>
      </label>

      <label className="ml-auto inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
        <span>Custom base</span>
        <input
          type="number"
          min={2}
          max={36}
          value={customTargetBase}
          onChange={(e) => {
            const v = Number.parseInt(e.target.value, 10);
            setCustomTargetBase(Number.isNaN(v) ? 36 : Math.min(36, Math.max(2, v)));
          }}
          className="h-7 w-16 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        />
      </label>
    </div>
  );

  const editableFields = [
    { label: "Binary (Base 2)", base: 2, value: result?.ok ? result.binary : "" },
    { label: "Octal (Base 8)", base: 8, value: result?.ok ? result.octal : "" },
    { label: "Decimal (Base 10)", base: 10, value: result?.ok ? result.decimal : "" },
    { label: "Hexadecimal (Base 16)", base: 16, value: result?.ok ? result.hex : "" },
    {
      label: `Custom (Base ${customTargetBase})`,
      base: customTargetBase,
      value: result?.ok ? result.custom : "",
    },
  ];

  return (
    <ToolShell<BaseSettings>
      slug="number-base-converter"
      input={input}
      onInputChange={setInput}
      output={result?.output ?? ""}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        if (ex.input.startsWith("0x")) setSourceBase(16);
        else if (ex.input.startsWith("0b")) setSourceBase(2);
        else setSourceBase(10);
        setInput(ex.input);
      }}
      onRun={run}
      downloadFilename="number-bases.txt"
      inputLabel="Edit Any Base (Live Two-Way)"
      outputLabel="Two's Complement & Summary"
      emptyHint="Edit any base field on the left to convert arbitrarily large BigInt numbers."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderInput={() => (
        <div className="space-y-3">
          {editableFields.map((field) => {
            const isActive = sourceBase === field.base;
            return (
              <div key={field.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`base-input-${field.base}`}
                    className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400"
                  >
                    {field.label}
                    {isActive && (
                      <span className="ml-2 rounded border border-black/15 px-1 py-px text-[9px] uppercase text-neutral-900 dark:border-white/15 dark:text-white">
                        Editing
                      </span>
                    )}
                  </label>
                  <button
                    type="button"
                    onClick={() => handleCopy(field.label, field.value)}
                    disabled={!field.value}
                    aria-label={`Copy ${field.label}`}
                    className="inline-flex h-6 items-center gap-1 rounded px-1.5 font-mono text-[10px] text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-950 disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    {copiedKey === field.label ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <input
                  id={`base-input-${field.base}`}
                  type="text"
                  value={isActive ? input : field.value}
                  onFocus={() => {
                    if (!isActive && field.value) {
                      setSourceBase(field.base);
                      setInput(field.value);
                    } else {
                      setSourceBase(field.base);
                    }
                  }}
                  onChange={(e) => {
                    setSourceBase(field.base);
                    setInput(e.target.value);
                  }}
                  spellCheck={false}
                  className={cn(
                    "h-9 w-full rounded-lg border bg-transparent px-3 font-mono text-xs text-neutral-950 focus:outline-none dark:text-white",
                    isActive
                      ? "border-neutral-950 dark:border-white"
                      : "border-black/10 dark:border-white/10"
                  )}
                />
              </div>
            );
          })}
        </div>
      )}
      renderOutput={() =>
        result?.ok && result.twosComplement.length > 0 ? (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
              <div className="border-b border-black/10 bg-neutral-50 px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400">
                Two&apos;s Complement (Fixed-Width Bit Representation)
              </div>
              <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {result.twosComplement.map((row) => (
                  <div key={row.bits} className="space-y-1 px-3.5 py-2.5">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-semibold text-neutral-950 dark:text-white">
                        {row.bits}-bit
                      </span>
                      <span className="text-neutral-500 dark:text-neutral-400">
                        {row.hex}
                      </span>
                    </div>
                    <div className="break-all font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
                      {row.binary}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null
      }
    />
  );
}
