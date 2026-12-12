"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  PX_SCALE_REFERENCE,
  convertPxRemCss,
  formatCssNumber,
  type PxRemResult,
  type RelativeUnit,
  type UnitDirection,
} from "./logic";

const TOOL_META = getToolBySlug("px-rem-converter")!;

interface PxRemSettings {
  direction: UnitDirection;
  targetUnit: RelativeUnit;
  rootSize: number;
  parentSize: number;
  skipOnePx: boolean;
}

export default function PxRemConverterTool() {
  const [input, setInput] = useState("");
  const [direction, setDirection] = useState<UnitDirection>("px-to-rem");
  const [targetUnit, setTargetUnit] = useState<RelativeUnit>("rem");
  const [rootSize, setRootSize] = useState(16);
  const [parentSize, setParentSize] = useState(16);
  const [skipOnePx, setSkipOnePx] = useState(true);
  const [showTable, setShowTable] = useState(false);
  const [result, setResult] = useState<PxRemResult | null>(null);

  const run = useCallback(() => {
    setResult(
      convertPxRemCss(input, {
        direction,
        targetUnit,
        rootSize,
        parentSize,
        skipOnePx,
        precision: 4,
      })
    );
  }, [input, direction, targetUnit, rootSize, parentSize, skipOnePx]);

  useEffect(() => {
    const byteLen = new TextEncoder().encode(input).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) return;
    const timer = setTimeout(run, 150);
    return () => clearTimeout(timer);
  }, [input, run]);

  const handleSwap = useCallback(() => {
    if (!result?.ok) return;
    setDirection((d) => (d === "px-to-rem" ? "rem-to-px" : "px-to-rem"));
    if (result.output) setInput(result.output);
  }, [result]);

  const settings = useMemo<PxRemSettings>(
    () => ({ direction, targetUnit, rootSize, parentSize, skipOnePx }),
    [direction, targetUnit, rootSize, parentSize, skipOnePx]
  );

  const handleRestoreSettings = useCallback((saved: Partial<PxRemSettings>) => {
    if (saved.direction === "px-to-rem" || saved.direction === "rem-to-px") {
      setDirection(saved.direction);
    }
    if (saved.targetUnit === "rem" || saved.targetUnit === "em") {
      setTargetUnit(saved.targetUnit);
    }
    if (typeof saved.rootSize === "number" && saved.rootSize > 0) {
      setRootSize(saved.rootSize);
    }
    if (typeof saved.parentSize === "number" && saved.parentSize > 0) {
      setParentSize(saved.parentSize);
    }
    if (typeof saved.skipOnePx === "boolean") setSkipOnePx(saved.skipOnePx);
  }, []);

  const activeBase = targetUnit === "em" ? parentSize : rootSize;

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Conversion direction"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        <button
          type="button"
          onClick={() => setDirection("px-to-rem")}
          aria-pressed={direction === "px-to-rem"}
          className={cn(
            "rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors",
            direction === "px-to-rem"
              ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
              : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          )}
        >
          px → {targetUnit}
        </button>
        <button
          type="button"
          onClick={() => setDirection("rem-to-px")}
          aria-pressed={direction === "rem-to-px"}
          className={cn(
            "rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors",
            direction === "rem-to-px"
              ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
              : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          )}
        >
          {targetUnit} → px
        </button>
      </div>

      <div
        role="group"
        aria-label="Relative unit"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["rem", "em"] as const).map((unit) => (
          <button
            key={unit}
            type="button"
            onClick={() => setTargetUnit(unit)}
            aria-pressed={targetUnit === unit}
            className={cn(
              "rounded-md px-2 py-1 font-mono text-xs font-medium transition-colors",
              targetUnit === unit
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {unit}
          </button>
        ))}
      </div>

      <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
        <span>{targetUnit === "em" ? "Parent (px)" : "Root (px)"}</span>
        <input
          type="number"
          min={1}
          max={200}
          value={targetUnit === "em" ? parentSize : rootSize}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (targetUnit === "em") {
              setParentSize(Number.isNaN(val) ? 16 : val);
            } else {
              setRootSize(Number.isNaN(val) ? 16 : val);
            }
          }}
          className="h-7 w-16 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        />
      </label>

      {direction === "px-to-rem" && (
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
          <input
            type="checkbox"
            checked={skipOnePx}
            onChange={(e) => setSkipOnePx(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
          />
          <span>Keep 1px</span>
        </label>
      )}

      <button
        type="button"
        onClick={() => setShowTable((s) => !s)}
        aria-pressed={showTable}
        className={cn(
          "ml-auto rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
          showTable
            ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-black"
            : "border-black/10 bg-white text-neutral-700 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300"
        )}
      >
        Scale table
      </button>
    </div>
  );

  return (
    <div className="space-y-4">
      <ToolShell<PxRemSettings>
        slug="px-rem-converter"
        input={input}
        onInputChange={setInput}
        output={result?.output ?? ""}
        error={result?.error ? { message: result.error } : null}
        durationMs={result?.durationMs ?? null}
        examples={TOOL_META.examples}
        onLoadExample={(ex) => {
          if (ex.label === "REM List") {
            setDirection("rem-to-px");
          } else {
            setDirection("px-to-rem");
          }
          setInput(ex.input);
        }}
        onRun={run}
        onSwap={handleSwap}
        swapDisabled={!result?.ok || !result?.output}
        downloadFilename="converted.css"
        downloadMimeType="text/css;charset=utf-8"
        inputLabel="Value or CSS Block Input"
        outputLabel={
          result?.replacementsCount
            ? `Converted Output (${result.replacementsCount} values)`
            : "Converted Output"
        }
        inputPlaceholder="24px or paste an entire CSS rule block..."
        emptyHint="Enter a pixel value (e.g. 24px) or paste a full CSS block on the left."
        settings={settings}
        onRestoreSettings={handleRestoreSettings}
        optionsBar={optionsBar}
      />

      {showTable && activeBase > 0 && (
        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#0A0A0A]">
          <div className="border-b border-black/[0.08] bg-neutral-50/70 px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:border-white/[0.08] dark:bg-neutral-950 dark:text-neutral-400">
            Quick Reference Scale (Base: {activeBase}px)
          </div>
          <div className="grid grid-cols-3 divide-x divide-y divide-black/[0.06] font-mono text-xs dark:divide-white/[0.06] sm:grid-cols-6">
            {PX_SCALE_REFERENCE.map((px) => (
              <button
                key={px}
                type="button"
                onClick={() => {
                  setDirection("px-to-rem");
                  setInput(`${px}px`);
                }}
                className="flex flex-col items-start px-3.5 py-2.5 text-left transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900/50"
              >
                <span className="font-semibold text-neutral-950 dark:text-white">
                  {px}px
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {formatCssNumber(px / activeBase, 4)}
                  {targetUnit}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
