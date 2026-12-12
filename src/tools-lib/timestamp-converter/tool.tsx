"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Clock, Copy } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn, copyToClipboard } from "@/lib/utils";
import {
  convertTimestamp,
  type TimestampConvertResult,
  type TimestampUnitMode,
} from "./logic";

const TOOL_META = getToolBySlug("timestamp-converter")!;

const COMMON_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Asia/Singapore",
  "Australia/Sydney",
];

interface TimestampSettings {
  unitMode: TimestampUnitMode;
  timeZone: string;
}

export default function TimestampConverterTool() {
  const [input, setInput] = useState("");
  const [unitMode, setUnitMode] = useState<TimestampUnitMode>("auto");
  const [timeZone, setTimeZone] = useState<string>("UTC");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [result, setResult] = useState<TimestampConvertResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Detect browser local timezone on mount
  useEffect(() => {
    try {
      const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (localTz) setTimeZone(localTz);
    } catch {
      // Keep UTC
    }
  }, []);

  // Live "now" clock (1s tick)
  useEffect(() => {
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const run = useCallback(() => {
    setResult(convertTimestamp(input, { unitMode, timeZone, nowMs: Date.now() }));
  }, [input, unitMode, timeZone]);

  useEffect(() => {
    const timer = setTimeout(run, 150);
    return () => clearTimeout(timer);
  }, [run]);

  const handleCopyField = async (label: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 1400);
    }
  };

  const settings = useMemo<TimestampSettings>(
    () => ({ unitMode, timeZone }),
    [unitMode, timeZone]
  );

  const handleRestoreSettings = useCallback((saved: Partial<TimestampSettings>) => {
    if (
      saved.unitMode === "auto" ||
      saved.unitMode === "seconds" ||
      saved.unitMode === "milliseconds"
    ) {
      setUnitMode(saved.unitMode);
    }
    if (typeof saved.timeZone === "string" && saved.timeZone.trim()) {
      setTimeZone(saved.timeZone);
    }
  }, []);

  const timezoneOptions = useMemo(() => {
    const set = new Set(COMMON_TIMEZONES);
    if (timeZone) set.add(timeZone);
    return Array.from(set);
  }, [timeZone]);

  const nowSeconds = Math.floor(nowMs / 1000);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Timestamp unit mode"
          className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
        >
          {(["auto", "seconds", "milliseconds"] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnitMode(u)}
              aria-pressed={unitMode === u}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors",
                unitMode === u
                  ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              {u}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
          <span>IANA Zone</span>
          <input
            list="boseui-iana-zones"
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value)}
            placeholder="UTC"
            className="h-7 w-44 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
          />
          <datalist id="boseui-iana-zones">
            {timezoneOptions.map((tz) => (
              <option key={tz} value={tz} />
            ))}
          </datalist>
        </label>
      </div>

      {/* Live Now Clock */}
      <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-neutral-600 dark:text-neutral-400">
        <Clock className="h-3.5 w-3.5" />
        <span>Now: {nowSeconds}</span>
        <button
          type="button"
          onClick={() => setInput(String(nowSeconds))}
          className="rounded-md border border-black/10 bg-white px-2 py-0.5 font-sans text-[11px] font-medium text-neutral-800 transition-colors hover:border-black/25 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white/25"
        >
          Use now
        </button>
      </div>
    </div>
  );

  const rows = result?.ok && result.isoUtc
    ? [
        { label: "Detected Input", value: result.detectedKind ?? "" },
        { label: "Unix Seconds", value: String(result.epochSeconds ?? "") },
        { label: "Unix Milliseconds", value: String(result.epochMs ?? "") },
        { label: "ISO 8601 (UTC)", value: result.isoUtc },
        { label: "UTC String", value: result.utcString ?? "" },
        { label: result.timeZone || "Time Zone", value: result.zoneString ?? "" },
        { label: "Browser Local", value: result.localString ?? "" },
        { label: "Relative Time", value: result.relative ?? "" },
      ]
    : [];

  return (
    <ToolShell<TimestampSettings>
      slug="timestamp-converter"
      input={input}
      onInputChange={setInput}
      output={result?.output ?? ""}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onRun={run}
      downloadFilename="timestamp.txt"
      inputLabel="Timestamp or Date Input"
      outputLabel="Converted Formats"
      inputPlaceholder="1735689600 or 2026-12-12T10:58:09Z"
      emptyHint="Enter Unix seconds, Unix milliseconds, or an ISO 8601 date string on the left, or click Use now."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderOutput={
        rows.length > 0
          ? () => (
              <div className="divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10 dark:divide-white/[0.06] dark:border-white/10">
                {rows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                        {row.label}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-xs text-neutral-950 dark:text-white">
                        {row.value}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyField(row.label, row.value)}
                      aria-label={`Copy ${row.label}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-black/10 text-neutral-500 transition-colors hover:border-black/25 hover:text-neutral-950 dark:border-white/10 dark:text-neutral-400 dark:hover:border-white/25 dark:hover:text-white"
                    >
                      {copiedKey === row.label ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )
          : undefined
      }
    />
  );
}
