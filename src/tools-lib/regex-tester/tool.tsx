"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  COMMON_REGEX_PATTERNS,
  REGEX_FLAGS,
  REGEX_WORKER_SOURCE,
  evaluateRegexSync,
  explainRegexTokens,
  sanitizeFlags,
  type RegexEvalResult,
  type RegexFlag,
} from "./logic";

const TOOL_META = getToolBySlug("regex-tester")!;
const WORKER_TIMEOUT_MS = 500;

interface RegexSettings {
  pattern: string;
  flags: string;
  replacement: string;
}

type OutputTab = "matches" | "replace" | "patterns" | "tokens";

export default function RegexTesterTool() {
  const [pattern, setPattern] = useState("(?<method>GET|POST|DELETE)\\s+(?<path>\\/[^\\s]+)");
  const [flags, setFlags] = useState("gm");
  const [testString, setTestString] = useState("");
  const [replacement, setReplacement] = useState("$<method> -> $<path>");
  const [outputTab, setOutputTab] = useState<OutputTab>("matches");
  const [result, setResult] = useState<RegexEvalResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reqIdRef = useRef(0);

  const disposeWorker = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => disposeWorker();
  }, [disposeWorker]);

  const runRegex = useCallback(
    (pat: string, flg: string, txt: string, rep: string) => {
      const cleanFlags = sanitizeFlags(flg);
      if (!pat) {
        setResult(
          evaluateRegexSync({
            pattern: pat,
            flags: cleanFlags,
            testString: txt,
            replacement: rep,
          })
        );
        setIsProcessing(false);
        return;
      }

      if (typeof Worker === "undefined") {
        setResult(
          evaluateRegexSync({
            pattern: pat,
            flags: cleanFlags,
            testString: txt,
            replacement: rep,
          })
        );
        setIsProcessing(false);
        return;
      }

      if (!workerRef.current) {
        const blob = new Blob([REGEX_WORKER_SOURCE], { type: "application/javascript" });
        const url = URL.createObjectURL(blob);
        workerRef.current = new Worker(url);
        URL.revokeObjectURL(url);
      }

      const reqId = ++reqIdRef.current;
      setIsProcessing(true);

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        if (reqId !== reqIdRef.current) return;
        disposeWorker();
        setIsProcessing(false);
        setResult({
          ok: false,
          matches: [],
          replaced: txt,
          output: "",
          timedOut: true,
          error: `Regex evaluation timed out after ${WORKER_TIMEOUT_MS}ms (possible catastrophic backtracking). Worker was terminated safely.`,
          durationMs: WORKER_TIMEOUT_MS,
        });
      }, WORKER_TIMEOUT_MS);

      workerRef.current.onmessage = (
        e: MessageEvent<{ id: number; result: RegexEvalResult }>
      ) => {
        if (e.data.id !== reqIdRef.current) return;
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        setIsProcessing(false);
        setResult(e.data.result);
      };

      workerRef.current.postMessage({
        id: reqId,
        pattern: pat,
        flags: cleanFlags,
        testString: txt,
        replacement: rep,
        maxMatches: 2000,
      });
    },
    [disposeWorker]
  );

  useEffect(() => {
    const byteLen = new TextEncoder().encode(testString).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) return;
    const timer = setTimeout(() => {
      runRegex(pattern, flags, testString, replacement);
    }, 150);
    return () => clearTimeout(timer);
  }, [pattern, flags, testString, replacement, runRegex]);

  const toggleFlag = (f: RegexFlag) => {
    setFlags((prev) =>
      prev.includes(f) ? prev.replace(f, "") : sanitizeFlags(prev + f)
    );
  };

  const tokenNotes = useMemo(() => explainRegexTokens(pattern), [pattern]);

  const highlightedSegments = useMemo(() => {
    if (!result?.ok || !testString || result.matches.length === 0) {
      return null;
    }
    const parts: { text: string; isMatch: boolean; matchIndex?: number }[] = [];
    let cursor = 0;
    for (let i = 0; i < result.matches.length; i++) {
      const m = result.matches[i];
      if (m.index < cursor) continue;
      if (m.index > cursor) {
        parts.push({ text: testString.slice(cursor, m.index), isMatch: false });
      }
      if (m.endIndex > m.index) {
        parts.push({
          text: testString.slice(m.index, m.endIndex),
          isMatch: true,
          matchIndex: i + 1,
        });
      }
      cursor = m.endIndex;
    }
    if (cursor < testString.length) {
      parts.push({ text: testString.slice(cursor), isMatch: false });
    }
    return parts;
  }, [result, testString]);

  const settings = useMemo<RegexSettings>(
    () => ({ pattern, flags, replacement }),
    [pattern, flags, replacement]
  );

  const handleRestoreSettings = useCallback((saved: Partial<RegexSettings>) => {
    if (typeof saved.pattern === "string") setPattern(saved.pattern);
    if (typeof saved.flags === "string") setFlags(sanitizeFlags(saved.flags));
    if (typeof saved.replacement === "string") setReplacement(saved.replacement);
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="regex-pattern-input" className="sr-only">
          Regular expression pattern
        </label>
        <div className="flex min-w-[240px] flex-1 items-center rounded-lg border border-black/15 bg-white px-2.5 dark:border-white/15 dark:bg-neutral-950">
          <span className="select-none font-mono text-xs text-neutral-400">/</span>
          <input
            id="regex-pattern-input"
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="Enter JavaScript regex pattern..."
            spellCheck={false}
            className="h-8 w-full bg-transparent px-1.5 font-mono text-xs text-neutral-950 focus:outline-none dark:text-white"
          />
          <span className="select-none font-mono text-xs text-neutral-400">
            /{sanitizeFlags(flags)}
          </span>
        </div>

        <div
          role="group"
          aria-label="Regex flags"
          className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
        >
          {REGEX_FLAGS.map((item) => {
            const active = flags.includes(item.flag);
            return (
              <button
                key={item.flag}
                type="button"
                onClick={() => toggleFlag(item.flag)}
                title={item.description}
                aria-pressed={active}
                className={cn(
                  "rounded-md px-2 py-1 font-mono text-xs font-medium transition-colors",
                  active
                    ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                    : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Regex output tabs"
          className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
        >
          {(
            [
              { id: "matches", label: `Matches (${result?.matches.length ?? 0})` },
              { id: "replace", label: "Replace preview" },
              { id: "patterns", label: "Common patterns" },
              { id: "tokens", label: "Token reference" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={outputTab === t.id}
              onClick={() => setOutputTab(t.id)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                outputTab === t.id
                  ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
          Worker timeout guard: {WORKER_TIMEOUT_MS}ms
        </span>
      </div>
    </div>
  );

  const activeOutputText =
    outputTab === "replace" ? result?.replaced ?? "" : result?.output ?? "";

  return (
    <ToolShell<RegexSettings>
      slug="regex-tester"
      input={testString}
      onInputChange={setTestString}
      output={activeOutputText}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      isProcessing={isProcessing}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        if (ex.label === "Named API Route") {
          setPattern("(?<method>GET|POST|DELETE)\\s+(?<path>\\/[^\\s]+)");
          setFlags("gm");
        } else if (ex.label === "Log Timestamps") {
          setPattern("\\[(?<ts>[^\\]]+)\\]\\s+(?<level>INFO|WARN|ERROR)\\s+request_id=(?<req>\\w+)");
          setFlags("g");
        } else if (ex.label === "Hex Colors") {
          setPattern("#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b");
          setFlags("g");
        }
        setTestString(ex.input);
      }}
      onRun={() => runRegex(pattern, flags, testString, replacement)}
      downloadFilename="regex-matches.txt"
      inputLabel="Test String"
      outputLabel={
        outputTab === "matches"
          ? "Match Highlights & Capture Groups"
          : outputTab === "replace"
            ? "Replace Preview"
            : outputTab === "patterns"
              ? "Common Patterns (With Honest Limits)"
              : "Pattern Token Explanation"
      }
      inputPlaceholder="Paste test text or log lines here..."
      emptyHint="Type test text on the left or switch to Common Patterns to load a preset."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderOutput={() => {
        if (outputTab === "patterns") {
          return (
            <div className="space-y-3">
              {COMMON_REGEX_PATTERNS.map((preset) => (
                <div
                  key={preset.id}
                  className="rounded-xl border border-black/10 p-3.5 dark:border-white/10"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-950 dark:text-white">
                      {preset.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPattern(preset.pattern);
                        setFlags(preset.flags);
                        setTestString(preset.sample);
                        setOutputTab("matches");
                      }}
                      className="rounded-md border border-black/15 px-2.5 py-1 text-[11px] font-medium text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-white/15 dark:text-white dark:hover:bg-neutral-900"
                    >
                      Use pattern
                    </button>
                  </div>
                  <code className="mt-1.5 block break-all rounded-md bg-neutral-50 px-2 py-1 font-mono text-[11px] text-neutral-800 dark:bg-neutral-950 dark:text-neutral-200">
                    /{preset.pattern}/{preset.flags}
                  </code>
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                    <span>{preset.limitNote}</span>
                  </p>
                </div>
              ))}
            </div>
          );
        }

        if (outputTab === "tokens") {
          return tokenNotes.length === 0 ? (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Enter a regex pattern above to see token explanations.
            </p>
          ) : (
            <div className="divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10 dark:divide-white/[0.06] dark:border-white/10">
              {tokenNotes.map((note) => (
                <div
                  key={note.token}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                >
                  <code className="rounded bg-neutral-100 px-2 py-0.5 font-mono font-semibold text-neutral-950 dark:bg-neutral-900 dark:text-white">
                    {note.token}
                  </code>
                  <span className="text-neutral-600 dark:text-neutral-300">
                    {note.meaning}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        if (outputTab === "replace") {
          return (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="regex-replace-input"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
                >
                  Replacement template ($1, $&lt;name&gt;, $$)
                </label>
                <input
                  id="regex-replace-input"
                  type="text"
                  value={replacement}
                  onChange={(e) => setReplacement(e.target.value)}
                  className="mt-1.5 h-8 w-full rounded-lg border border-black/10 bg-transparent px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:text-white dark:focus:border-white"
                />
              </div>
              <textarea
                readOnly
                value={result?.replaced ?? ""}
                aria-label="Replaced text preview"
                className="min-h-[220px] w-full resize-y rounded-xl border border-black/10 bg-transparent p-3 font-mono text-[13px] leading-relaxed text-neutral-950 focus:outline-none dark:border-white/10 dark:text-neutral-100"
              />
            </div>
          );
        }

        return (
          <div className="space-y-4">
            {/* Highlighted Test String */}
            <div className="rounded-xl border border-black/10 p-3.5 dark:border-white/10">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Highlighted Matches ({result?.matches.length ?? 0})
              </div>
              <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-neutral-800 dark:text-neutral-200">
                {highlightedSegments
                  ? highlightedSegments.map((seg, idx) =>
                      seg.isMatch ? (
                        <mark
                          key={idx}
                          className="rounded bg-neutral-950 px-1 py-0.5 text-white dark:bg-white dark:text-black"
                        >
                          {seg.text}
                        </mark>
                      ) : (
                        <span key={idx}>{seg.text}</span>
                      )
                    )
                  : testString || "No matches found."}
              </pre>
            </div>

            {/* Capture Groups & Named Groups Table */}
            {result?.matches && result.matches.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
                <div className="border-b border-black/10 bg-neutral-50 px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400">
                  Matches &amp; Capture Groups
                </div>
                <div className="max-h-60 overflow-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-black/[0.06] text-[11px] text-neutral-500 dark:border-white/[0.06] dark:text-neutral-400">
                      <tr>
                        <th className="px-3 py-2 font-medium">#</th>
                        <th className="px-3 py-2 font-medium">Span</th>
                        <th className="px-3 py-2 font-medium">Match</th>
                        <th className="px-3 py-2 font-medium">Groups</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
                      {result.matches.slice(0, 100).map((m, idx) => {
                        const namedEntries = Object.entries(m.namedGroups);
                        return (
                          <tr key={idx}>
                            <td className="px-3 py-2 align-top text-neutral-400">
                              {idx + 1}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2 align-top text-neutral-500">
                              {m.index}..{m.endIndex}
                            </td>
                            <td className="break-all px-3 py-2 align-top font-semibold text-neutral-950 dark:text-white">
                              {m.match || '""'}
                            </td>
                            <td className="px-3 py-2 align-top text-neutral-600 dark:text-neutral-300">
                              {namedEntries.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {namedEntries.map(([k, v]) => (
                                    <span
                                      key={k}
                                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] dark:bg-neutral-900"
                                    >
                                      {k}={v}
                                    </span>
                                  ))}
                                </div>
                              ) : m.groups.length > 0 ? (
                                m.groups.map((g, gi) => `$${gi + 1}=${g}`).join(", ")
                              ) : (
                                <span className="text-neutral-400">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );
      }}
    />
  );
}
