"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  CRON_PRESETS,
  explainAndComputeCron,
  type CronDialect,
  type CronExplainResult,
} from "./logic";

const TOOL_META = getToolBySlug("cron-explainer")!;

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
];

interface CronSettings {
  dialect: CronDialect;
  timeZone: string;
}

export default function CronExplainerTool() {
  const [input, setInput] = useState("*/15 9-17 * * 1-5");
  const [dialect, setDialect] = useState<CronDialect>("5-field");
  const [timeZone, setTimeZone] = useState("UTC");
  const [builderMin, setBuilderMin] = useState("0");
  const [builderHour, setBuilderHour] = useState("9");
  const [builderDom, setBuilderDom] = useState("*");
  const [builderMonth, setBuilderMonth] = useState("*");
  const [builderDow, setBuilderDow] = useState("1-5");
  const [result, setResult] = useState<CronExplainResult | null>(null);

  useEffect(() => {
    try {
      const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (localTz) setTimeZone(localTz);
    } catch {}
  }, []);

  const run = useCallback(() => {
    setResult(
      explainAndComputeCron({
        expression: input,
        dialect,
        timeZone,
        count: 10,
      })
    );
  }, [input, dialect, timeZone]);

  useEffect(() => {
    const timer = setTimeout(run, 150);
    return () => clearTimeout(timer);
  }, [run]);

  const applyBuilder = (
    m = builderMin,
    h = builderHour,
    dom = builderDom,
    mon = builderMonth,
    dow = builderDow
  ) => {
    const expr =
      dialect === "6-field" ? `0 ${m} ${h} ${dom} ${mon} ${dow}` : `${m} ${h} ${dom} ${mon} ${dow}`;
    setInput(expr);
  };

  const settings = useMemo<CronSettings>(
    () => ({ dialect, timeZone }),
    [dialect, timeZone]
  );

  const handleRestoreSettings = useCallback((saved: Partial<CronSettings>) => {
    if (saved.dialect === "5-field" || saved.dialect === "6-field") {
      setDialect(saved.dialect);
    }
    if (typeof saved.timeZone === "string" && saved.timeZone.trim()) {
      setTimeZone(saved.timeZone);
    }
  }, []);

  const outputText = useMemo(() => {
    if (!result?.ok || !result.description) return "";
    return [
      `Expression: ${result.normalizedExpression} (${dialect})`,
      `Summary:    ${result.description}`,
      "",
      `Next 10 runs (${timeZone}):`,
      ...result.nextRuns.map((r, i) => `${i + 1}. ${r.zonedFormatted} (${r.relative})`),
    ].join("\n");
  }, [result, dialect, timeZone]);

  const tzOptions = useMemo(() => {
    const set = new Set(TIMEZONES);
    if (timeZone) set.add(timeZone);
    return Array.from(set);
  }, [timeZone]);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Cron dialect"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["5-field", "6-field"] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDialect(d)}
            aria-pressed={dialect === d}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              dialect === d
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {d === "5-field" ? "5-field (Standard)" : "6-field (+ Seconds)"}
          </button>
        ))}
      </div>

      <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
        <span>IANA Zone</span>
        <input
          list="cron-iana-zones"
          value={timeZone}
          onChange={(e) => setTimeZone(e.target.value)}
          className="h-7 w-44 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        />
        <datalist id="cron-iana-zones">
          {tzOptions.map((tz) => (
            <option key={tz} value={tz} />
          ))}
        </datalist>
      </label>

      <div className="flex flex-wrap items-center gap-1.5">
        {CRON_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setInput(dialect === "6-field" ? p.expr6 : p.expr5)}
            className="rounded-md border border-black/10 bg-white px-2 py-1 text-[11px] text-neutral-700 transition-colors hover:border-black/25 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <ToolShell<CronSettings>
      slug="cron-explainer"
      input={input}
      onInputChange={setInput}
      output={outputText}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        const fieldsCount = ex.input.trim().split(/\s+/).length;
        if (fieldsCount === 6) setDialect("6-field");
        else if (fieldsCount === 5) setDialect("5-field");
        setInput(ex.input);
      }}
      onRun={run}
      downloadFilename="cron-schedule.txt"
      inputLabel="Cron Expression & Builder"
      outputLabel="Plain-English Breakdown & Next 10 Runs"
      securityNotice="Dialect note: Supports standard Vixie/Unix 5-field (or 6-field with seconds) cron. When both day-of-month and day-of-week are non-wildcard, standard cron matches EITHER (OR semantics)."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderInput={() => (
        <div className="space-y-4">
          <label className="block space-y-1.5">
            <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Cron expression or macro (@daily, @hourly, @weekly)
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder="*/15 9-17 * * 1-5"
              className="h-10 w-full rounded-xl border border-black/15 bg-transparent px-3 font-mono text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
            />
          </label>

          {/* Small Interactive Builder */}
          <div className="rounded-xl border border-black/10 p-3.5 dark:border-white/10">
            <div className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Quick Schedule Builder
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <label className="space-y-1 text-xs">
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Minute</span>
                <select
                  value={builderMin}
                  onChange={(e) => {
                    setBuilderMin(e.target.value);
                    applyBuilder(e.target.value, builderHour, builderDom, builderMonth, builderDow);
                  }}
                  className="h-8 w-full rounded-md border border-black/10 bg-white px-2 font-mono text-xs dark:border-white/10 dark:bg-neutral-950 dark:text-white"
                >
                  <option value="*">Every min (*)</option>
                  <option value="*/5">Every 5m (*/5)</option>
                  <option value="*/15">Every 15m (*/15)</option>
                  <option value="0">:00</option>
                  <option value="30">:30</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Hour</span>
                <select
                  value={builderHour}
                  onChange={(e) => {
                    setBuilderHour(e.target.value);
                    applyBuilder(builderMin, e.target.value, builderDom, builderMonth, builderDow);
                  }}
                  className="h-8 w-full rounded-md border border-black/10 bg-white px-2 font-mono text-xs dark:border-white/10 dark:bg-neutral-950 dark:text-white"
                >
                  <option value="*">Every hr (*)</option>
                  <option value="0">00:00</option>
                  <option value="9">09:00</option>
                  <option value="9-17">9–17</option>
                  <option value="*/6">Every 6h</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Day (Month)</span>
                <select
                  value={builderDom}
                  onChange={(e) => {
                    setBuilderDom(e.target.value);
                    applyBuilder(builderMin, builderHour, e.target.value, builderMonth, builderDow);
                  }}
                  className="h-8 w-full rounded-md border border-black/10 bg-white px-2 font-mono text-xs dark:border-white/10 dark:bg-neutral-950 dark:text-white"
                >
                  <option value="*">Any (*)</option>
                  <option value="1">1st (1)</option>
                  <option value="15">15th (15)</option>
                  <option value="1,15">1st &amp; 15th</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Month</span>
                <select
                  value={builderMonth}
                  onChange={(e) => {
                    setBuilderMonth(e.target.value);
                    applyBuilder(builderMin, builderHour, builderDom, e.target.value, builderDow);
                  }}
                  className="h-8 w-full rounded-md border border-black/10 bg-white px-2 font-mono text-xs dark:border-white/10 dark:bg-neutral-950 dark:text-white"
                >
                  <option value="*">Every (*)</option>
                  <option value="1">Jan (1)</option>
                  <option value="1-3">Q1 (1-3)</option>
                  <option value="1,7">Jan &amp; Jul</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Day (Week)</span>
                <select
                  value={builderDow}
                  onChange={(e) => {
                    setBuilderDow(e.target.value);
                    applyBuilder(builderMin, builderHour, builderDom, builderMonth, e.target.value);
                  }}
                  className="h-8 w-full rounded-md border border-black/10 bg-white px-2 font-mono text-xs dark:border-white/10 dark:bg-neutral-950 dark:text-white"
                >
                  <option value="*">Any (*)</option>
                  <option value="1-5">Weekdays (1-5)</option>
                  <option value="0,6">Weekends (0,6)</option>
                  <option value="MON">Monday (MON)</option>
                </select>
              </label>
            </div>
          </div>
        </div>
      )}
      renderOutput={() =>
        result?.ok && result.description ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-black/10 p-3.5 dark:border-white/10">
              <div className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Plain-English Schedule
              </div>
              <p className="mt-1 text-sm font-medium text-neutral-950 dark:text-white">
                {result.description}
              </p>
              {result.usesDomAndDowOr && (
                <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                  Note: Both Day-of-Month and Day-of-Week are specified; standard cron runs when EITHER matches.
                </p>
              )}
            </div>

            {/* Field Breakdown Table */}
            <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-black/10 bg-neutral-50 font-mono text-[11px] text-neutral-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400">
                  <tr>
                    <th className="px-3 py-2 font-medium">Field</th>
                    <th className="px-3 py-2 font-medium">Raw</th>
                    <th className="px-3 py-2 font-medium">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
                  {result.fields.map((f) => (
                    <tr key={f.field}>
                      <td className="px-3 py-2 font-medium text-neutral-950 dark:text-white">
                        {f.field}
                      </td>
                      <td className="px-3 py-2 font-mono text-neutral-700 dark:text-neutral-300">
                        {f.raw}
                      </td>
                      <td className="px-3 py-2 text-neutral-600 dark:text-neutral-400">
                        {f.meaning}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Next 10 Run Times */}
            <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
              <div className="border-b border-black/10 bg-neutral-50 px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400">
                Next {result.nextRuns.length} Runs ({timeZone})
              </div>
              <div className="divide-y divide-black/[0.05] font-mono text-xs dark:divide-white/[0.05]">
                {result.nextRuns.map((runItem, idx) => (
                  <div
                    key={runItem.isoUtc}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                  >
                    <span className="text-neutral-950 dark:text-white">
                      {idx + 1}. {runItem.zonedFormatted}
                    </span>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {runItem.relative}
                    </span>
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
