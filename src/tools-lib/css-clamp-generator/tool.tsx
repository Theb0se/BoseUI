"use client";

import React, { useCallback, useMemo, useState } from "react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  computeCssClamp,
  evaluateClampAtViewport,
  generateFluidTypeScale,
  type ClampInputUnit,
} from "./logic";

const TOOL_META = getToolBySlug("css-clamp-generator")!;

interface ClampSettings {
  minSize: number;
  maxSize: number;
  minViewport: number;
  maxViewport: number;
  unit: ClampInputUnit;
  rootSize: number;
  scaleMode: boolean;
}

export default function CssClampGeneratorTool() {
  const [minSize, setMinSize] = useState(18);
  const [maxSize, setMaxSize] = useState(40);
  const [minViewport, setMinViewport] = useState(375);
  const [maxViewport, setMaxViewport] = useState(1280);
  const [unit, setUnit] = useState<ClampInputUnit>("px");
  const [rootSize, setRootSize] = useState(16);
  const [previewViewport, setPreviewViewport] = useState(768);
  const [scaleMode, setScaleMode] = useState(false);
  const [minRatio, setMinRatio] = useState(1.2);
  const [maxRatio, setMaxRatio] = useState(1.25);

  const result = useMemo(
    () =>
      computeCssClamp({
        minSize,
        maxSize,
        minViewport,
        maxViewport,
        unit,
        rootSize,
      }),
    [minSize, maxSize, minViewport, maxViewport, unit, rootSize]
  );

  const previewSizePx = useMemo(
    () =>
      evaluateClampAtViewport(
        { minSize, maxSize, minViewport, maxViewport, unit, rootSize },
        previewViewport
      ),
    [minSize, maxSize, minViewport, maxViewport, unit, rootSize, previewViewport]
  );

  const typeScale = useMemo(() => {
    if (!scaleMode) return [];
    const baseMinPx = unit === "rem" ? minSize * rootSize : minSize;
    const baseMaxPx = unit === "rem" ? maxSize * rootSize : maxSize;
    return generateFluidTypeScale({
      baseMinPx,
      baseMaxPx,
      minRatio,
      maxRatio,
      minViewport,
      maxViewport,
      rootSize,
    });
  }, [scaleMode, minSize, maxSize, unit, rootSize, minRatio, maxRatio, minViewport, maxViewport]);

  const outputText = useMemo(() => {
    if (!result.ok) return "";
    if (!scaleMode) {
      return `font-size: ${result.clampCss};`;
    }
    return [
      ":root {",
      ...typeScale.map((s) => `  ${s.token}: ${s.clampCss};`),
      "}",
    ].join("\n");
  }, [result, scaleMode, typeScale]);

  const settings = useMemo<ClampSettings>(
    () => ({ minSize, maxSize, minViewport, maxViewport, unit, rootSize, scaleMode }),
    [minSize, maxSize, minViewport, maxViewport, unit, rootSize, scaleMode]
  );

  const handleRestoreSettings = useCallback((saved: Partial<ClampSettings>) => {
    if (typeof saved.minSize === "number") setMinSize(saved.minSize);
    if (typeof saved.maxSize === "number") setMaxSize(saved.maxSize);
    if (typeof saved.minViewport === "number") setMinViewport(saved.minViewport);
    if (typeof saved.maxViewport === "number") setMaxViewport(saved.maxViewport);
    if (saved.unit === "px" || saved.unit === "rem") setUnit(saved.unit);
    if (typeof saved.rootSize === "number" && saved.rootSize > 0) setRootSize(saved.rootSize);
    if (typeof saved.scaleMode === "boolean") setScaleMode(saved.scaleMode);
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Input unit"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["px", "rem"] as const).map((u) => (
          <button
            key={u}
            type="button"
            onClick={() => {
              if (u === unit) return;
              if (u === "rem") {
                setMinSize(Math.round((minSize / rootSize) * 1000) / 1000);
                setMaxSize(Math.round((maxSize / rootSize) * 1000) / 1000);
              } else {
                setMinSize(Math.round(minSize * rootSize * 10) / 10);
                setMaxSize(Math.round(maxSize * rootSize * 10) / 10);
              }
              setUnit(u);
            }}
            aria-pressed={unit === u}
            className={cn(
              "rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors",
              unit === u
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {u}
          </button>
        ))}
      </div>

      <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
        <span>Root (px)</span>
        <input
          type="number"
          min={8}
          max={48}
          value={rootSize}
          onChange={(e) => setRootSize(Math.max(1, Number(e.target.value) || 16))}
          className="h-7 w-16 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        />
      </label>

      <button
        type="button"
        onClick={() => setScaleMode((s) => !s)}
        aria-pressed={scaleMode}
        className={cn(
          "ml-auto rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
          scaleMode
            ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-black"
            : "border-black/10 bg-white text-neutral-700 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300"
        )}
      >
        Full type scale
      </button>
    </div>
  );

  // SVG chart coordinates
  const chartW = 360;
  const chartH = 120;
  const padX = 28;
  const padY = 16;
  const pts = result.chartPoints;
  const chartPath = useMemo(() => {
    if (pts.length < 2) return "";
    const minVp = pts[0].viewport;
    const maxVp = pts[pts.length - 1].viewport;
    const minSz = Math.min(...pts.map((p) => p.sizePx));
    const maxSz = Math.max(...pts.map((p) => p.sizePx));
    const szSpan = Math.max(1, maxSz - minSz);
    const vpSpan = Math.max(1, maxVp - minVp);

    return pts
      .map((p, idx) => {
        const x = padX + ((p.viewport - minVp) / vpSpan) * (chartW - padX * 2);
        const y = chartH - padY - ((p.sizePx - minSz) / szSpan) * (chartH - padY * 2);
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [pts]);

  return (
    <ToolShell<ClampSettings>
      slug="css-clamp-generator"
      input={outputText}
      onInputChange={() => {}}
      output={outputText}
      error={result.error ? { message: result.error } : null}
      durationMs={result.durationMs}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        const parts = ex.input.split(",").map(Number);
        if (parts.length === 4 && parts.every(Number.isFinite)) {
          setUnit("px");
          setMinSize(parts[0]);
          setMaxSize(parts[1]);
          setMinViewport(parts[2]);
          setMaxViewport(parts[3]);
          setScaleMode(ex.label.toLowerCase().includes("scale"));
        }
      }}
      readOnlyInput
      disablePersistence
      disableInputShare
      downloadFilename={scaleMode ? "fluid-type-scale.css" : "clamp.css"}
      downloadMimeType="text/css;charset=utf-8"
      inputLabel="Bounds & Viewport Inputs"
      outputLabel={scaleMode ? "Fluid Type Scale CSS" : "clamp() Output & Live Preview"}
      securityNotice="Accessibility note: Output uses rem + vw instead of bare vw so users can still zoom text to 200% in browser settings (WCAG 1.4.4)."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderInput={() => (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="block font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                Min size ({unit})
              </span>
              <input
                type="number"
                step={unit === "rem" ? "0.125" : "1"}
                value={minSize}
                onChange={(e) => setMinSize(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                Max size ({unit})
              </span>
              <input
                type="number"
                step={unit === "rem" ? "0.125" : "1"}
                value={maxSize}
                onChange={(e) => setMaxSize(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                Min viewport (px)
              </span>
              <input
                type="number"
                value={minViewport}
                onChange={(e) => setMinViewport(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                Max viewport (px)
              </span>
              <input
                type="number"
                value={maxViewport}
                onChange={(e) => setMaxViewport(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
              />
            </label>
          </div>

          {scaleMode && (
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-black/10 p-3 dark:border-white/10">
              <label className="space-y-1">
                <span className="block font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                  Min scale ratio
                </span>
                <input
                  type="number"
                  step="0.05"
                  min="1.05"
                  max="2"
                  value={minRatio}
                  onChange={(e) => setMinRatio(Math.max(1.01, Number(e.target.value) || 1.2))}
                  className="h-8 w-full rounded-md border border-black/10 bg-transparent px-2.5 font-mono text-xs text-neutral-950 dark:border-white/10 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="block font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                  Max scale ratio
                </span>
                <input
                  type="number"
                  step="0.05"
                  min="1.05"
                  max="2"
                  value={maxRatio}
                  onChange={(e) => setMaxRatio(Math.max(1.01, Number(e.target.value) || 1.25))}
                  className="h-8 w-full rounded-md border border-black/10 bg-transparent px-2.5 font-mono text-xs text-neutral-950 dark:border-white/10 dark:text-white"
                />
              </label>
            </div>
          )}

          {/* Draggable Viewport Simulator Slider */}
          <div className="space-y-2 rounded-xl border border-black/10 p-3.5 dark:border-white/10">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <label htmlFor="clamp-vp-slider" className="text-neutral-600 dark:text-neutral-400">
                Simulated viewport: <strong className="text-neutral-950 dark:text-white">{previewViewport}px</strong>
              </label>
              <span className="text-neutral-950 dark:text-white">
                Computed: <strong>{previewSizePx}px</strong>
              </span>
            </div>
            <input
              id="clamp-vp-slider"
              type="range"
              min={Math.max(240, minViewport - 160)}
              max={maxViewport + 160}
              value={previewViewport}
              onChange={(e) => setPreviewViewport(Number(e.target.value))}
              className="w-full accent-neutral-950 dark:accent-white"
            />
          </div>
        </div>
      )}
      renderOutput={() =>
        result.ok ? (
          <div className="space-y-4">
            <pre className="overflow-x-auto rounded-xl border border-black/10 bg-neutral-50/70 p-3.5 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100">
              {outputText}
            </pre>

            {/* Live Resizing Text Preview */}
            <div className="rounded-xl border border-black/10 p-4 dark:border-white/10">
              <div className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                Preview at {previewViewport}px ({previewSizePx}px)
              </div>
              <p
                className="mt-2 font-semibold leading-tight tracking-tight text-neutral-950 dark:text-white"
                style={{ fontSize: `${previewSizePx}px` }}
              >
                Fluid typography scales smoothly.
              </p>
            </div>

            {/* Small Size vs Viewport Chart */}
            {chartPath && (
              <div className="rounded-xl border border-black/10 p-3 dark:border-white/10">
                <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                  <span>Size vs Viewport Curve</span>
                  <span>
                    {Math.min(result.minPx, result.maxPx)}px → {Math.max(result.minPx, result.maxPx)}px
                  </span>
                </div>
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="h-28 w-full text-neutral-950 dark:text-white"
                  role="img"
                  aria-label="Chart showing computed size across viewport widths"
                >
                  <path
                    d={chartPath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>
        ) : null
      }
    />
  );
}
