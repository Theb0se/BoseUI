"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Sparkles, X } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn, copyToClipboard } from "@/lib/utils";
import {
  computeWcagContrast,
  formatAllColorFormats,
  parseColor,
  rgbaToHex,
  suggestNearestPassingColor,
} from "./logic";

const TOOL_META = getToolBySlug("color-converter")!;

export default function ColorConverterTool() {
  const [fgInput, setFgInput] = useState("#3b82f6");
  const [bgInput, setBgInput] = useState("#0d0d0d");
  const [combinedInput, setCombinedInput] = useState("#3b82f6 | #0d0d0d");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fgRgba = useMemo(() => parseColor(fgInput), [fgInput]);
  const bgRgba = useMemo(() => parseColor(bgInput), [bgInput]);

  useEffect(() => {
    setCombinedInput(`${fgInput} | ${bgInput}`);
  }, [fgInput, bgInput]);

  const handleCombinedChange = useCallback((raw: string) => {
    setCombinedInput(raw);
    if (raw.includes("|")) {
      const [fgPart, bgPart] = raw.split("|");
      if (fgPart !== undefined) setFgInput(fgPart.trim());
      if (bgPart !== undefined) setBgInput(bgPart.trim());
    } else if (raw.trim()) {
      setFgInput(raw.trim());
    }
  }, []);

  const fgFormats = useMemo(
    () => (fgRgba ? formatAllColorFormats(fgRgba) : null),
    [fgRgba]
  );

  const contrast = useMemo(() => {
    if (!fgRgba || !bgRgba) return null;
    return computeWcagContrast(fgRgba, bgRgba);
  }, [fgRgba, bgRgba]);

  const aaSuggestion = useMemo(() => {
    if (!fgRgba || !bgRgba || !contrast || contrast.aaNormal) return null;
    return suggestNearestPassingColor(fgRgba, bgRgba, 4.5);
  }, [fgRgba, bgRgba, contrast]);

  const aaaSuggestion = useMemo(() => {
    if (!fgRgba || !bgRgba || !contrast || contrast.aaaNormal) return null;
    return suggestNearestPassingColor(fgRgba, bgRgba, 7.0);
  }, [fgRgba, bgRgba, contrast]);

  const errorMessage = useMemo(() => {
    if (fgInput.trim() && !fgRgba) {
      return `Could not parse foreground color "${fgInput}". Use HEX, rgb(), hsl(), or oklch().`;
    }
    if (bgInput.trim() && !bgRgba) {
      return `Could not parse background color "${bgInput}". Use HEX, rgb(), hsl(), or oklch().`;
    }
    return null;
  }, [fgInput, bgInput, fgRgba, bgRgba]);

  const outputSummary = useMemo(() => {
    if (!fgFormats || !contrast) return "";
    return [
      `HEX:      ${fgFormats.hex}`,
      `RGB:      ${fgFormats.rgb}`,
      `HSL:      ${fgFormats.hsl}`,
      `OKLCH:    ${fgFormats.oklch}`,
      `Contrast: ${contrast.ratio}:1 against ${bgInput}`,
      `WCAG AA:  Normal ${contrast.aaNormal ? "PASS" : "FAIL"} | Large ${contrast.aaLarge ? "PASS" : "FAIL"}`,
      `WCAG AAA: Normal ${contrast.aaaNormal ? "PASS" : "FAIL"} | Large ${contrast.aaaLarge ? "PASS" : "FAIL"}`,
    ].join("\n");
  }, [fgFormats, contrast, bgInput]);

  const handleCopy = async (label: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 1400);
    }
  };

  return (
    <ToolShell
      slug="color-converter"
      input={combinedInput}
      onInputChange={handleCombinedChange}
      output={outputSummary}
      error={errorMessage ? { message: errorMessage } : null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => handleCombinedChange(ex.input)}
      onSwap={() => {
        const prevFg = fgInput;
        setFgInput(bgInput);
        setBgInput(prevFg);
      }}
      downloadFilename="color-contrast.txt"
      inputLabel="Foreground & Background Colors"
      outputLabel="Conversions & WCAG 2 Contrast"
      emptyHint="Pick or paste foreground and background colors on the left."
      renderInput={() => (
        <div className="space-y-4">
          {/* Foreground control */}
          <div className="space-y-1.5">
            <label
              htmlFor="color-fg-input"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
            >
              Foreground color (HEX, RGB, HSL, OKLCH)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Pick foreground color"
                value={fgRgba ? rgbaToHex({ ...fgRgba, a: 1 }).slice(0, 7) : "#000000"}
                onChange={(e) => setFgInput(e.target.value)}
                className="h-9 w-11 cursor-pointer rounded-lg border border-black/10 bg-transparent p-0.5 dark:border-white/10"
              />
              <input
                id="color-fg-input"
                type="text"
                value={fgInput}
                onChange={(e) => setFgInput(e.target.value)}
                placeholder="#3b82f6 or oklch(0.62 0.21 259)"
                className="h-9 flex-1 rounded-lg border border-black/10 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:text-white dark:focus:border-white"
              />
            </div>
          </div>

          {/* Background control */}
          <div className="space-y-1.5">
            <label
              htmlFor="color-bg-input"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
            >
              Background color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Pick background color"
                value={bgRgba ? rgbaToHex({ ...bgRgba, a: 1 }).slice(0, 7) : "#ffffff"}
                onChange={(e) => setBgInput(e.target.value)}
                className="h-9 w-11 cursor-pointer rounded-lg border border-black/10 bg-transparent p-0.5 dark:border-white/10"
              />
              <input
                id="color-bg-input"
                type="text"
                value={bgInput}
                onChange={(e) => setBgInput(e.target.value)}
                placeholder="#0d0d0d"
                className="h-9 flex-1 rounded-lg border border-black/10 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:text-white dark:focus:border-white"
              />
            </div>
          </div>

          {/* Live Contrast Preview Card */}
          {fgFormats && bgRgba && (
            <div
              className="rounded-xl border border-black/10 p-5 dark:border-white/10"
              style={{
                backgroundColor: rgbaToHex(bgRgba),
                color: fgFormats.hex,
              }}
            >
              <div className="text-lg font-semibold">
                Large Heading Sample (18pt / 24px)
              </div>
              <p className="mt-1.5 text-sm leading-relaxed">
                Normal body text sample at 14px. Good contrast keeps interfaces
                readable across bright and dim environments.
              </p>
            </div>
          )}
        </div>
      )}
      renderOutput={() =>
        fgFormats && contrast ? (
          <div className="space-y-4">
            {/* WCAG Contrast Ratio Header */}
            <div className="rounded-xl border border-black/10 p-4 dark:border-white/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    WCAG 2 Contrast Ratio
                  </div>
                  <div className="mt-1 font-mono text-3xl font-bold tabular-nums text-neutral-950 dark:text-white">
                    {contrast.ratio.toFixed(2)}:1
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "AA Normal", pass: contrast.aaNormal, min: "4.5:1" },
                    { label: "AA Large", pass: contrast.aaLarge, min: "3.0:1" },
                    { label: "AAA Normal", pass: contrast.aaaNormal, min: "7.0:1" },
                    { label: "AAA Large", pass: contrast.aaaLarge, min: "4.5:1" },
                  ].map((badge) => (
                    <div
                      key={badge.label}
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px]",
                        badge.pass
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
                      )}
                    >
                      {badge.pass ? (
                        <Check className="h-3 w-3 shrink-0" />
                      ) : (
                        <X className="h-3 w-3 shrink-0" />
                      )}
                      <span>{badge.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nearest Passing Color Suggestions */}
              {(aaSuggestion || aaaSuggestion) && (
                <div className="mt-4 space-y-2 border-t border-black/[0.06] pt-3 dark:border-white/[0.06]">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                    <Sparkles className="h-3 w-3" />
                    <span>Nearest passing foreground color</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {aaSuggestion && (
                      <button
                        type="button"
                        onClick={() => setFgInput(aaSuggestion.hex)}
                        className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-neutral-50 px-2.5 py-1.5 font-mono text-xs text-neutral-950 transition-colors hover:border-black/30 dark:border-white/15 dark:bg-neutral-900 dark:text-white dark:hover:border-white/30"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded border border-black/15"
                          style={{ backgroundColor: aaSuggestion.hex }}
                        />
                        <span>
                          Apply AA: {aaSuggestion.hex} ({aaSuggestion.ratio.toFixed(2)}:1)
                        </span>
                      </button>
                    )}
                    {aaaSuggestion && (
                      <button
                        type="button"
                        onClick={() => setFgInput(aaaSuggestion.hex)}
                        className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-neutral-50 px-2.5 py-1.5 font-mono text-xs text-neutral-950 transition-colors hover:border-black/30 dark:border-white/15 dark:bg-neutral-900 dark:text-white dark:hover:border-white/30"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded border border-black/15"
                          style={{ backgroundColor: aaaSuggestion.hex }}
                        />
                        <span>
                          Apply AAA: {aaaSuggestion.hex} ({aaaSuggestion.ratio.toFixed(2)}:1)
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Converted Color Formats */}
            <div className="divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10 dark:divide-white/[0.06] dark:border-white/10">
              {[
                { label: "HEX", value: fgFormats.hex },
                { label: "RGB", value: fgFormats.rgb },
                { label: "HSL", value: fgFormats.hsl },
                { label: "OKLCH", value: fgFormats.oklch },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                      {item.label}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-xs text-neutral-950 dark:text-white">
                      {item.value}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.label, item.value)}
                    aria-label={`Copy ${item.label}`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-black/10 text-neutral-500 transition-colors hover:border-black/25 hover:text-neutral-950 dark:border-white/10 dark:text-neutral-400 dark:hover:border-white/25 dark:hover:text-white"
                  >
                    {copiedKey === item.label ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null
      }
    />
  );
}
