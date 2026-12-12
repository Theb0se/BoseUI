"use client";

import React, { useCallback, useMemo, useState } from "react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import {
  bumpSemVer,
  compareSemVer,
  explainSemVerRange,
  parseSemVer,
  satisfiesSemVerRange,
  type SemVerBumpType,
} from "./logic";

const TOOL_META = getToolBySlug("semver-calculator")!;

interface SemVerSettings {
  compareTarget: string;
  rangeExpr: string;
  preId: string;
}

export default function SemVerCalculatorTool() {
  const [versionInput, setVersionInput] = useState("1.4.2-beta.1+build.42");
  const [compareTarget, setCompareTarget] = useState("1.4.2");
  const [rangeExpr, setRangeExpr] = useState("^1.4.0");
  const [preId, setPreId] = useState("alpha");

  const evaluation = useMemo(() => {
    try {
      const parsed = parseSemVer(versionInput);
      const cmp = compareTarget.trim() ? compareSemVer(parsed, compareTarget) : null;
      const inRange = rangeExpr.trim()
        ? satisfiesSemVerRange(versionInput, rangeExpr)
        : null;
      const rangeExplanation = rangeExpr.trim() ? explainSemVerRange(rangeExpr) : "";
      return {
        ok: true as const,
        parsed,
        cmp,
        inRange,
        rangeExplanation,
      };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "Invalid SemVer input.",
      };
    }
  }, [versionInput, compareTarget, rangeExpr]);

  const handleBump = (type: SemVerBumpType) => {
    try {
      setVersionInput(bumpSemVer(versionInput, type, preId));
    } catch {
      // Ignore bump if current version is invalid
    }
  };

  const outputText = useMemo(() => {
    if (!evaluation.ok) return "";
    const p = evaluation.parsed;
    return [
      `Major:      ${p.major}`,
      `Minor:      ${p.minor}`,
      `Patch:      ${p.patch}`,
      `Prerelease: ${p.prerelease.length ? p.prerelease.join(".") : "(none)"}`,
      `Build:      ${p.build.length ? p.build.join(".") : "(none)"}`,
      evaluation.cmp !== null
        ? `Compare:    ${versionInput.trim()} ${evaluation.cmp === -1 ? "<" : evaluation.cmp === 1 ? ">" : "==="} ${compareTarget.trim()}`
        : "",
      evaluation.inRange !== null
        ? `Range:      ${evaluation.inRange ? "SATISFIES" : "DOES NOT SATISFY"} ${rangeExpr}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");
  }, [evaluation, versionInput, compareTarget, rangeExpr]);

  const settings = useMemo<SemVerSettings>(
    () => ({ compareTarget, rangeExpr, preId }),
    [compareTarget, rangeExpr, preId]
  );

  const handleRestoreSettings = useCallback((saved: Partial<SemVerSettings>) => {
    if (typeof saved.compareTarget === "string") setCompareTarget(saved.compareTarget);
    if (typeof saved.rangeExpr === "string") setRangeExpr(saved.rangeExpr);
    if (typeof saved.preId === "string") setPreId(saved.preId);
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
        Bump:
      </span>
      {(
        [
          "major",
          "minor",
          "patch",
          "premajor",
          "prerelease",
        ] as const
      ).map((b) => (
        <button
          key={b}
          type="button"
          onClick={() => handleBump(b)}
          disabled={!evaluation.ok}
          className="rounded-lg border border-black/10 bg-white px-2.5 py-1 font-mono text-xs font-medium text-neutral-800 transition-colors hover:border-black/25 disabled:opacity-40 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white/25"
        >
          {b}
        </button>
      ))}
      <label className="ml-auto inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
        <span>Pre-id</span>
        <input
          type="text"
          value={preId}
          onChange={(e) => setPreId(e.target.value)}
          className="h-7 w-24 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        />
      </label>
    </div>
  );

  return (
    <ToolShell<SemVerSettings>
      slug="semver-calculator"
      input={versionInput}
      onInputChange={setVersionInput}
      output={outputText}
      error={!evaluation.ok ? { message: evaluation.error } : null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        const [ver, rng] = ex.input.split("|").map((s) => s.trim());
        if (ver) setVersionInput(ver);
        if (rng) setRangeExpr(rng);
      }}
      downloadFilename="semver.txt"
      inputLabel="Version, Comparison & Range"
      outputLabel="Parsed SemVer 2.0.0 & Range Check"
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderInput={() => (
        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Primary Version
            </span>
            <input
              type="text"
              value={versionInput}
              onChange={(e) => setVersionInput(e.target.value)}
              placeholder="1.4.2-beta.1+build.42"
              className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Compare Precedence Against
            </span>
            <input
              type="text"
              value={compareTarget}
              onChange={(e) => setCompareTarget(e.target.value)}
              placeholder="1.4.2"
              className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              npm Range (^, ~, &gt;=, ||, -, x)
            </span>
            <input
              type="text"
              value={rangeExpr}
              onChange={(e) => setRangeExpr(e.target.value)}
              placeholder="^1.4.0 || >=2.0.0"
              className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
            />
          </label>
        </div>
      )}
      renderOutput={() =>
        evaluation.ok ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Major", value: evaluation.parsed.major },
                { label: "Minor", value: evaluation.parsed.minor },
                { label: "Patch", value: evaluation.parsed.patch },
              ].map((part) => (
                <div
                  key={part.label}
                  className="rounded-xl border border-black/10 p-3 dark:border-white/10"
                >
                  <div className="font-mono text-[10px] uppercase text-neutral-500 dark:text-neutral-400">
                    {part.label}
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-neutral-950 dark:text-white">
                    {part.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10 text-xs dark:divide-white/[0.06] dark:border-white/10">
              <div className="flex justify-between px-3.5 py-2.5">
                <span className="text-neutral-500 dark:text-neutral-400">Pre-release</span>
                <span className="font-mono text-neutral-950 dark:text-white">
                  {evaluation.parsed.prerelease.length
                    ? evaluation.parsed.prerelease.join(".")
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between px-3.5 py-2.5">
                <span className="text-neutral-500 dark:text-neutral-400">Build metadata</span>
                <span className="font-mono text-neutral-950 dark:text-white">
                  {evaluation.parsed.build.length
                    ? evaluation.parsed.build.join(".")
                    : "—"}
                </span>
              </div>
              {evaluation.cmp !== null && (
                <div className="flex justify-between px-3.5 py-2.5">
                  <span className="text-neutral-500 dark:text-neutral-400">Precedence</span>
                  <span className="font-mono font-semibold text-neutral-950 dark:text-white">
                    {versionInput.trim()}{" "}
                    {evaluation.cmp === -1 ? "<" : evaluation.cmp === 1 ? ">" : "==="}{" "}
                    {compareTarget.trim()}
                  </span>
                </div>
              )}
            </div>

            {evaluation.inRange !== null && (
              <div className="rounded-xl border border-black/10 p-3.5 dark:border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-neutral-950 dark:text-white">
                    Range: {rangeExpr}
                  </span>
                  <span
                    className={
                      evaluation.inRange
                        ? "rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                        : "rounded bg-red-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-red-700 dark:text-red-300"
                    }
                  >
                    {evaluation.inRange ? "Matches" : "Does not match"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {evaluation.rangeExplanation}
                </p>
              </div>
            )}
          </div>
        ) : null
      }
    />
  );
}
