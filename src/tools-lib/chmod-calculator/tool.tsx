"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  CHMOD_PRESETS,
  chmodStateToOctal,
  chmodStateToSymbolic,
  computeUmaskDefaults,
  parseOctalChmod,
  parseSymbolicChmod,
  type ChmodState,
} from "./logic";

const TOOL_META = getToolBySlug("chmod-calculator")!;

interface ChmodSettings {
  octal: string;
  umask: string;
  targetName: string;
}

export default function ChmodCalculatorTool() {
  const [state, setState] = useState<ChmodState>(() => parseOctalChmod("755"));
  const [octalText, setOctalText] = useState("755");
  const [symbolicText, setSymbolicText] = useState("rwxr-xr-x");
  const [targetName, setTargetName] = useState("script.sh");
  const [umaskInput, setUmaskInput] = useState("022");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const syncFromState = useCallback((next: ChmodState) => {
    setState(next);
    setOctalText(chmodStateToOctal(next));
    setSymbolicText(chmodStateToSymbolic(next));
    setErrorMsg(null);
  }, []);

  const handleOctalChange = (val: string) => {
    setOctalText(val);
    try {
      const parsed = parseOctalChmod(val);
      setState(parsed);
      setSymbolicText(chmodStateToSymbolic(parsed));
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Invalid octal chmod.");
    }
  };

  const handleSymbolicChange = (val: string) => {
    setSymbolicText(val);
    try {
      const parsed = parseSymbolicChmod(val);
      setState(parsed);
      setOctalText(chmodStateToOctal(parsed));
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Invalid symbolic chmod.");
    }
  };

  const toggleScopeBit = (
    scope: "owner" | "group" | "others",
    perm: "read" | "write" | "execute"
  ) => {
    const next: ChmodState = {
      ...state,
      [scope]: {
        ...state[scope],
        [perm]: !state[scope][perm],
      },
    };
    syncFromState(next);
  };

  const toggleSpecial = (bit: "setuid" | "setgid" | "sticky") => {
    syncFromState({ ...state, [bit]: !state[bit] });
  };

  const umaskResult = useMemo(() => computeUmaskDefaults(umaskInput), [umaskInput]);

  const commandText = `chmod ${chmodStateToOctal(state)} ${targetName.trim() || "file"}`;
  const outputSummary = [
    `Command:  ${commandText}`,
    `Octal:    ${chmodStateToOctal(state)}`,
    `Symbolic: ${chmodStateToSymbolic(state)}`,
    umaskResult.ok
      ? `Umask ${umaskResult.umaskOctal}: Files ${umaskResult.fileOctal} (${umaskResult.fileSymbolic}) | Dirs ${umaskResult.dirOctal} (${umaskResult.dirSymbolic})`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const settings = useMemo<ChmodSettings>(
    () => ({ octal: chmodStateToOctal(state), umask: umaskInput, targetName }),
    [state, umaskInput, targetName]
  );

  const handleRestoreSettings = useCallback(
    (saved: Partial<ChmodSettings>) => {
      if (typeof saved.octal === "string") {
        try {
          syncFromState(parseOctalChmod(saved.octal));
        } catch {}
      }
      if (typeof saved.umask === "string") setUmaskInput(saved.umask);
      if (typeof saved.targetName === "string") setTargetName(saved.targetName);
    },
    [syncFromState]
  );

  useEffect(() => {
    // Keep preset example buttons synchronized cleanly
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
        Presets:
      </span>
      {CHMOD_PRESETS.map((preset) => (
        <button
          key={preset.octal}
          type="button"
          onClick={() => syncFromState(parseOctalChmod(preset.octal))}
          title={preset.explanation}
          className={cn(
            "rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors",
            octalText === preset.octal
              ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-black"
              : "border-black/10 bg-white text-neutral-700 hover:border-black/25 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300"
          )}
        >
          {preset.octal}
        </button>
      ))}
    </div>
  );

  return (
    <ToolShell<ChmodSettings>
      slug="chmod-calculator"
      input={octalText}
      onInputChange={handleOctalChange}
      output={outputSummary}
      error={errorMsg ? { message: errorMsg } : null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        if (/^[0-7]{3,4}$/.test(ex.input.trim())) {
          handleOctalChange(ex.input.trim());
        } else {
          handleSymbolicChange(ex.input.trim());
        }
      }}
      downloadFilename="chmod-command.txt"
      inputLabel="Permissions Grid & Sync Inputs"
      outputLabel="Command & Umask Calculator"
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderInput={() => (
        <div className="space-y-4">
          {/* Two-way Octal + Symbolic Inputs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="block font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                Octal (3 or 4 digits)
              </span>
              <input
                type="text"
                value={octalText}
                onChange={(e) => handleOctalChange(e.target.value)}
                placeholder="755"
                className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white dark:focus:border-white"
              />
            </label>

            <label className="space-y-1">
              <span className="block font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                Symbolic (9 or 10 chars)
              </span>
              <input
                type="text"
                value={symbolicText}
                onChange={(e) => handleSymbolicChange(e.target.value)}
                placeholder="rwxr-xr-x"
                className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white dark:focus:border-white"
              />
            </label>
          </div>

          {/* Checkbox Grid */}
          <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-black/10 bg-neutral-50 font-mono text-[11px] text-neutral-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">Scope</th>
                  <th className="px-3 py-2.5 text-center font-medium">Read (4)</th>
                  <th className="px-3 py-2.5 text-center font-medium">Write (2)</th>
                  <th className="px-3 py-2.5 text-center font-medium">Execute (1)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {(
                  [
                    { key: "owner", label: "Owner (u)" },
                    { key: "group", label: "Group (g)" },
                    { key: "others", label: "Others (o)" },
                  ] as const
                ).map((row) => (
                  <tr key={row.key}>
                    <td className="px-3.5 py-2.5 font-medium text-neutral-950 dark:text-white">
                      {row.label}
                    </td>
                    {(["read", "write", "execute"] as const).map((perm) => (
                      <td key={perm} className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          aria-label={`${row.label} ${perm}`}
                          checked={state[row.key][perm]}
                          onChange={() => toggleScopeBit(row.key, perm)}
                          className="h-4 w-4 cursor-pointer rounded accent-neutral-950 dark:accent-white"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Special Bits */}
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-black/10 px-3.5 py-2.5 dark:border-white/10">
            <span className="font-mono text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              Special bits:
            </span>
            {(
              [
                { key: "setuid", label: "Setuid (4000)" },
                { key: "setgid", label: "Setgid (2000)" },
                { key: "sticky", label: "Sticky (1000)" },
              ] as const
            ).map((sp) => (
              <label
                key={sp.key}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-800 select-none dark:text-neutral-200"
              >
                <input
                  type="checkbox"
                  checked={state[sp.key]}
                  onChange={() => toggleSpecial(sp.key)}
                  className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
                />
                <span>{sp.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
      renderOutput={() => (
        <div className="space-y-4">
          {/* Command Preview */}
          <div className="rounded-xl border border-black/10 p-4 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Generated Command
              </span>
              <input
                type="text"
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                aria-label="Target file or directory name"
                className="h-7 w-36 rounded-md border border-black/10 bg-transparent px-2 font-mono text-[11px] text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:text-white"
              />
            </div>
            <pre className="mt-2.5 overflow-x-auto rounded-lg bg-neutral-950 px-3.5 py-2.5 font-mono text-xs text-white dark:bg-neutral-900">
              {commandText}
            </pre>
          </div>

          {/* Preset Explanations */}
          <div className="rounded-xl border border-black/10 p-4 dark:border-white/10">
            <div className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Common Presets
            </div>
            <div className="mt-2.5 space-y-2">
              {CHMOD_PRESETS.slice(0, 4).map((p) => (
                <div key={p.octal} className="text-xs leading-relaxed">
                  <span className="font-mono font-semibold text-neutral-950 dark:text-white">
                    {p.label}:
                  </span>{" "}
                  <span className="text-neutral-600 dark:text-neutral-400">
                    {p.explanation}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Umask Calculator */}
          <div className="rounded-xl border border-black/10 p-4 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="umask-input"
                className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400"
              >
                Umask Calculator
              </label>
              <input
                id="umask-input"
                type="text"
                value={umaskInput}
                onChange={(e) => setUmaskInput(e.target.value)}
                placeholder="022"
                className="h-7 w-20 rounded-md border border-black/10 bg-transparent px-2 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:text-white"
              />
            </div>

            {umaskResult.ok ? (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-black/[0.08] bg-neutral-50/70 p-2.5 dark:border-white/[0.08] dark:bg-neutral-950">
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Default new files (666 &amp; ~mask)
                  </div>
                  <div className="mt-1 font-mono text-xs font-semibold text-neutral-950 dark:text-white">
                    {umaskResult.fileOctal} ({umaskResult.fileSymbolic})
                  </div>
                </div>
                <div className="rounded-lg border border-black/[0.08] bg-neutral-50/70 p-2.5 dark:border-white/[0.08] dark:bg-neutral-950">
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Default new directories (777 &amp; ~mask)
                  </div>
                  <div className="mt-1 font-mono text-xs font-semibold text-neutral-950 dark:text-white">
                    {umaskResult.dirOctal} ({umaskResult.dirSymbolic})
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-red-600 dark:text-red-400">
                {umaskResult.error}
              </p>
            )}
          </div>
        </div>
      )}
    />
  );
}
