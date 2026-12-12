"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  computeDiff,
  type DiffGranularity,
  type DiffMode,
  type DiffResult,
  type DiffViewMode,
} from "./logic";

const TOOL_META = getToolBySlug("diff-checker")!;
const DIFF_WORKER_THRESHOLD_BYTES = 200_000; // 200 KB

interface DiffSettings {
  mode: DiffMode;
  granularity: DiffGranularity;
  viewMode: DiffViewMode;
  ignoreWhitespace: boolean;
  ignoreCase: boolean;
  contextLines: number;
}

const DIFF_WORKER_SOURCE = `
function myersDiff(a, b, equals) {
  const n = a.length, m = b.length;
  function findMiddleSnake(aStart, aEnd, bStart, bEnd) {
    const N = aEnd - aStart, M = bEnd - bStart;
    const delta = N - M, odd = (delta & 1) !== 0;
    const max = Math.ceil((N + M) / 2), offset = max + 1, size = 2 * offset + 1;
    const vf = new Int32Array(size).fill(-1);
    const vb = new Int32Array(size).fill(-1);
    vf[offset + 1] = 0; vb[offset + 1] = 0;
    for (let d = 0; d <= max; d++) {
      for (let k = -d; k <= d; k += 2) {
        const idx = k + offset;
        let x = (k === -d || (k !== d && vf[idx - 1] < vf[idx + 1])) ? vf[idx + 1] : vf[idx - 1] + 1;
        let y = x - k, x0 = x, y0 = y;
        while (x < N && y < M && equals(a[aStart + x], b[bStart + y])) { x++; y++; }
        vf[idx] = x;
        if (odd && k >= delta - (d - 1) && k <= delta + (d - 1)) {
          const revIdx = (delta - k) + offset;
          if (vb[revIdx] !== -1 && vf[idx] + vb[revIdx] >= N) {
            return { x: aStart + x0, y: bStart + y0, u: aStart + x, v: bStart + y };
          }
        }
      }
      for (let k = -d; k <= d; k += 2) {
        const idx = k + offset;
        let rx = (k === -d || (k !== d && vb[idx - 1] < vb[idx + 1])) ? vb[idx + 1] : vb[idx - 1] + 1;
        let ry = rx - k, u0 = N - rx, v0 = M - ry;
        while (rx < N && ry < M && equals(a[aEnd - 1 - rx], b[bEnd - 1 - ry])) { rx++; ry++; }
        vb[idx] = rx;
        if (!odd && k >= delta - d && k <= delta + d) {
          const fwdIdx = (delta - k) + offset;
          if (vf[fwdIdx] !== -1 && vf[fwdIdx] + vb[idx] >= N) {
            return { x: aStart + (N - rx), y: bStart + (M - ry), u: aStart + u0, v: bStart + v0 };
          }
        }
      }
    }
    return { x: aStart, y: bStart, u: aStart, v: bStart };
  }
  const out = [];
  function recurse(aStart, aEnd, bStart, bEnd) {
    while (aStart < aEnd && bStart < bEnd && equals(a[aStart], b[bStart])) {
      out.push({ type: "equal", value: a[aStart] }); aStart++; bStart++;
    }
    const suffix = [];
    while (aEnd > aStart && bEnd > bStart && equals(a[aEnd - 1], b[bEnd - 1])) {
      suffix.push(a[aEnd - 1]); aEnd--; bEnd--;
    }
    if (aStart === aEnd) {
      for (let j = bStart; j < bEnd; j++) out.push({ type: "add", value: b[j] });
    } else if (bStart === bEnd) {
      for (let i = aStart; i < aEnd; i++) out.push({ type: "remove", value: a[i] });
    } else {
      const s = findMiddleSnake(aStart, aEnd, bStart, bEnd);
      recurse(aStart, s.x, bStart, s.y);
      for (let i = s.x; i < s.u; i++) out.push({ type: "equal", value: a[i] });
      recurse(s.u, aEnd, s.v, bEnd);
    }
    for (let k = suffix.length - 1; k >= 0; k--) out.push({ type: "equal", value: suffix[k] });
  }
  recurse(0, n, 0, m);
  return out;
}
function sortKeysDeep(value) {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    const out = {};
    for (const k of Object.keys(value).sort((a, b) => a.localeCompare(b))) out[k] = sortKeysDeep(value[k]);
    return out;
  }
  return value;
}
self.onmessage = function(e) {
  const { id, leftInput, rightInput, options } = e.data;
  const start = performance.now();
  let aText = leftInput, bText = rightInput, g = options.granularity;
  if (options.mode === "json") {
    try {
      aText = leftInput.trim() ? JSON.stringify(sortKeysDeep(JSON.parse(leftInput)), null, 2) : "";
      bText = rightInput.trim() ? JSON.stringify(sortKeysDeep(JSON.parse(rightInput)), null, 2) : "";
      g = "line";
    } catch (err) {
      self.postMessage({ id, result: { ok: false, ops: [], sideBySide: [], unifiedDiff: "", additions: 0, deletions: 0, unchanged: 0, changeIndices: [], error: "JSON parse error: " + (err && err.message || ""), durationMs: performance.now() - start } });
      return;
    }
  }
  const split = (t) => !t ? [] : g === "char" ? Array.from(t) : g === "word" ? (t.match(/\\S+|\\s+/g) || []) : t.split(/\\r\\n|\\r|\\n/);
  const norm = (s) => { let r = s; if (options.ignoreWhitespace) r = r.replace(/\\s+/g, " ").trim(); if (options.ignoreCase) r = r.toLowerCase(); return r; };
  const rawOps = myersDiff(split(aText), split(bText), (x, y) => norm(x) === norm(y));
  let oi = 0, ni = 0, additions = 0, deletions = 0, unchanged = 0;
  const ops = rawOps.map((op) => {
    if (op.type === "equal") { unchanged++; return { type: "equal", value: op.value, oldIndex: oi++, newIndex: ni++ }; }
    if (op.type === "remove") { deletions++; return { type: "remove", value: op.value, oldIndex: oi++ }; }
    additions++; return { type: "add", value: op.value, newIndex: ni++ };
  });
  const sideBySide = [], changeIndices = [];
  if (g === "line") {
    let i = 0;
    while (i < ops.length) {
      if (ops[i].type === "equal") { sideBySide.push({ leftNum: ops[i].oldIndex + 1, rightNum: ops[i].newIndex + 1, leftText: ops[i].value, rightText: ops[i].value, kind: "equal" }); i++; continue; }
      const rem = [], add = [];
      while (i < ops.length && ops[i].type !== "equal") { if (ops[i].type === "remove") rem.push(ops[i]); else add.push(ops[i]); i++; }
      changeIndices.push(sideBySide.length);
      const maxLen = Math.max(rem.length, add.length);
      for (let k = 0; k < maxLen; k++) {
        sideBySide.push({ leftNum: rem[k] ? rem[k].oldIndex + 1 : undefined, rightNum: add[k] ? add[k].newIndex + 1 : undefined, leftText: rem[k] ? rem[k].value : "", rightText: add[k] ? add[k].value : "", kind: rem[k] && add[k] ? "modify" : rem[k] ? "remove" : "add" });
      }
    }
  }
  let unifiedDiff = "";
  if (g === "line" && (additions > 0 || deletions > 0)) {
    const ctx = Math.max(0, Math.floor(options.contextLines));
    const ch = [];
    for (let i = 0; i < ops.length; i++) if (ops[i].type !== "equal") ch.push(i);
    const ranges = [];
    for (const p of ch) {
      const s = Math.max(0, p - ctx), en = Math.min(ops.length - 1, p + ctx);
      if (!ranges.length || s > ranges[ranges.length - 1][1] + 1) ranges.push([s, en]);
      else ranges[ranges.length - 1][1] = Math.max(ranges[ranges.length - 1][1], en);
    }
    const lines = ["--- original", "+++ modified"];
    for (const [s, en] of ranges) {
      let os = 1, ns = 1, oc = 0, nc = 0;
      for (let i = 0; i < s; i++) { if (ops[i].type !== "add") os++; if (ops[i].type !== "remove") ns++; }
      const body = [];
      for (let i = s; i <= en; i++) {
        const o = ops[i];
        if (o.type === "equal") { oc++; nc++; body.push(" " + o.value); }
        else if (o.type === "remove") { oc++; body.push("-" + o.value); }
        else { nc++; body.push("+" + o.value); }
      }
      lines.push("@@ -" + os + "," + oc + " +" + ns + "," + nc + " @@", ...body);
    }
    unifiedDiff = lines.join("\\n");
  }
  self.postMessage({ id, result: { ok: true, ops, sideBySide, unifiedDiff, additions, deletions, unchanged, changeIndices, durationMs: performance.now() - start } });
};
`;

export default function DiffCheckerTool() {
  const [leftInput, setLeftInput] = useState("");
  const [rightInput, setRightInput] = useState("");
  const [mode, setMode] = useState<DiffMode>("text");
  const [granularity, setGranularity] = useState<DiffGranularity>("line");
  const [viewMode, setViewMode] = useState<DiffViewMode>("side-by-side");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [contextLines, setContextLines] = useState(3);
  const [activeChangeCursor, setActiveChangeCursor] = useState(0);
  const [result, setResult] = useState<DiffResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(0);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const combinedInput = useMemo(
    () => `${leftInput}\n<<<BOSEUI_DIFF_SPLIT>>>\n${rightInput}`,
    [leftInput, rightInput]
  );

  const runDiff = useCallback(
    (
      left: string,
      right: string,
      opts: {
        mode: DiffMode;
        granularity: DiffGranularity;
        ignoreWhitespace: boolean;
        ignoreCase: boolean;
        contextLines: number;
      }
    ) => {
      const totalBytes = new TextEncoder().encode(left + right).length;
      if (totalBytes >= DIFF_WORKER_THRESHOLD_BYTES && typeof Worker !== "undefined") {
        setIsProcessing(true);
        if (!workerRef.current) {
          const blob = new Blob([DIFF_WORKER_SOURCE], { type: "application/javascript" });
          const url = URL.createObjectURL(blob);
          workerRef.current = new Worker(url);
          URL.revokeObjectURL(url);
        }
        const reqId = ++reqIdRef.current;
        workerRef.current.onmessage = (
          e: MessageEvent<{ id: number; result: DiffResult }>
        ) => {
          if (e.data.id !== reqIdRef.current) return;
          setResult(e.data.result);
          setActiveChangeCursor(0);
          setIsProcessing(false);
        };
        workerRef.current.postMessage({
          id: reqId,
          leftInput: left,
          rightInput: right,
          options: opts,
        });
        return;
      }

      setResult(computeDiff(left, right, opts));
      setActiveChangeCursor(0);
      setIsProcessing(false);
    },
    []
  );

  useEffect(() => {
    const totalBytes = new TextEncoder().encode(leftInput + rightInput).length;
    if (totalBytes >= DIFF_WORKER_THRESHOLD_BYTES) return;
    const timer = setTimeout(() => {
      runDiff(leftInput, rightInput, {
        mode,
        granularity,
        ignoreWhitespace,
        ignoreCase,
        contextLines,
      });
    }, 150);
    return () => clearTimeout(timer);
  }, [
    leftInput,
    rightInput,
    mode,
    granularity,
    ignoreWhitespace,
    ignoreCase,
    contextLines,
    runDiff,
  ]);

  const jumpToChange = (delta: number) => {
    if (!result?.changeIndices.length) return;
    const nextIdx =
      (activeChangeCursor + delta + result.changeIndices.length) %
      result.changeIndices.length;
    setActiveChangeCursor(nextIdx);
    const rowIdx = result.changeIndices[nextIdx];
    document.getElementById(`diff-row-${rowIdx}`)?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const settings = useMemo<DiffSettings>(
    () => ({
      mode,
      granularity,
      viewMode,
      ignoreWhitespace,
      ignoreCase,
      contextLines,
    }),
    [mode, granularity, viewMode, ignoreWhitespace, ignoreCase, contextLines]
  );

  const handleRestoreSettings = useCallback((saved: Partial<DiffSettings>) => {
    if (saved.mode === "text" || saved.mode === "json") setMode(saved.mode);
    if (
      saved.granularity === "line" ||
      saved.granularity === "word" ||
      saved.granularity === "char"
    ) {
      setGranularity(saved.granularity);
    }
    if (
      saved.viewMode === "side-by-side" ||
      saved.viewMode === "inline" ||
      saved.viewMode === "unified"
    ) {
      setViewMode(saved.viewMode);
    }
    if (typeof saved.ignoreWhitespace === "boolean") setIgnoreWhitespace(saved.ignoreWhitespace);
    if (typeof saved.ignoreCase === "boolean") setIgnoreCase(saved.ignoreCase);
    if (typeof saved.contextLines === "number") setContextLines(saved.contextLines);
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Diff mode"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["text", "json"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium uppercase transition-colors",
              mode === m
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {m}
          </button>
        ))}
      </div>

      {mode === "text" && (
        <div
          role="group"
          aria-label="Diff granularity"
          className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
        >
          {(["line", "word", "char"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGranularity(g)}
              aria-pressed={granularity === g}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium capitalize transition-colors",
                granularity === g
                  ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              {g}
            </button>
          ))}
        </div>
      )}

      {(mode === "json" || granularity === "line") && (
        <div
          role="group"
          aria-label="Diff view"
          className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
        >
          {(
            [
              { id: "side-by-side", label: "Side by side" },
              { id: "inline", label: "Inline" },
              { id: "unified", label: "Unified" },
            ] as const
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setViewMode(v.id)}
              aria-pressed={viewMode === v.id}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                viewMode === v.id
                  ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={ignoreWhitespace}
          onChange={(e) => setIgnoreWhitespace(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>Ignore whitespace</span>
      </label>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={ignoreCase}
          onChange={(e) => setIgnoreCase(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>Ignore case</span>
      </label>

      <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
        <span>Context</span>
        <input
          type="number"
          min={0}
          max={20}
          value={contextLines}
          onChange={(e) => setContextLines(Math.max(0, Number(e.target.value) || 0))}
          className="h-7 w-14 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        />
      </label>
    </div>
  );

  const outputText =
    result?.unifiedDiff ||
    result?.ops
      .map((o) => (o.type === "add" ? `+${o.value}` : o.type === "remove" ? `-${o.value}` : ` ${o.value}`))
      .join(granularity === "line" ? "\n" : "") ||
    "";

  return (
    <ToolShell<DiffSettings>
      slug="diff-checker"
      input={combinedInput}
      onInputChange={(val) => {
        if (val === "") {
          setLeftInput("");
          setRightInput("");
        } else if (val.includes("<<<BOSEUI_DIFF_SPLIT>>>")) {
          const [l, r] = val.split("\n<<<BOSEUI_DIFF_SPLIT>>>\n");
          setLeftInput(l ?? "");
          setRightInput(r ?? "");
        } else {
          setLeftInput(val);
        }
      }}
      output={outputText}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      isProcessing={isProcessing}
      largeInputThresholdBytes={DIFF_WORKER_THRESHOLD_BYTES}
      extraStats={
        result?.ok
          ? `+${result.additions} additions · -${result.deletions} deletions`
          : undefined
      }
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        const [l, r] = ex.input.split("\n---\n");
        if (ex.label.toLowerCase().includes("json")) setMode("json");
        else setMode("text");
        setLeftInput(l ?? "");
        setRightInput(r ?? "");
      }}
      onRun={() =>
        runDiff(leftInput, rightInput, {
          mode,
          granularity,
          ignoreWhitespace,
          ignoreCase,
          contextLines,
        })
      }
      onSwap={() => {
        const tmp = leftInput;
        setLeftInput(rightInput);
        setRightInput(tmp);
      }}
      copyLabel="Copy unified diff"
      downloadFilename="changes.diff"
      inputLabel="Original & Modified Inputs"
      outputLabel="Myers Diff Output"
      emptyHint="Paste original and modified text or JSON on the left to compute a Myers diff."
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      outputHeaderExtra={
        result?.ok && result.changeIndices.length > 0 ? (
          <div className="flex items-center gap-1">
            <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
              {activeChangeCursor + 1}/{result.changeIndices.length}
            </span>
            <button
              type="button"
              onClick={() => jumpToChange(-1)}
              aria-label="Previous change"
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-black/10 text-neutral-600 hover:text-neutral-950 dark:border-white/10 dark:text-neutral-400 dark:hover:text-white"
            >
              <ArrowUp className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => jumpToChange(1)}
              aria-label="Next change"
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-black/10 text-neutral-600 hover:text-neutral-950 dark:border-white/10 dark:text-neutral-400 dark:hover:text-white"
            >
              <ArrowDown className="h-3 w-3" />
            </button>
          </div>
        ) : null
      }
      renderInput={() => (
        <div className="grid grid-cols-1 gap-3">
          <label className="space-y-1">
            <span className="block font-mono text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              Original
            </span>
            <textarea
              value={leftInput}
              onChange={(e) => setLeftInput(e.target.value)}
              spellCheck={false}
              placeholder="Original text or JSON..."
              className="min-h-[160px] w-full resize-y rounded-xl border border-black/10 bg-transparent p-3 font-mono text-xs leading-relaxed text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:text-neutral-100 dark:focus:border-white"
            />
          </label>
          <label className="space-y-1">
            <span className="block font-mono text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              Modified
            </span>
            <textarea
              value={rightInput}
              onChange={(e) => setRightInput(e.target.value)}
              spellCheck={false}
              placeholder="Modified text or JSON..."
              className="min-h-[160px] w-full resize-y rounded-xl border border-black/10 bg-transparent p-3 font-mono text-xs leading-relaxed text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:text-neutral-100 dark:focus:border-white"
            />
          </label>
        </div>
      )}
      renderOutput={() => {
        if (!result?.ok) return null;
        if (!leftInput && !rightInput) {
          return (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Enter text in both Original and Modified boxes on the left.
            </p>
          );
        }

        if (mode === "text" && granularity !== "line") {
          return (
            <div className="max-h-[420px] overflow-auto rounded-xl border border-black/10 p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words dark:border-white/10">
              {result.ops.map((op, idx) => (
                <span
                  key={idx}
                  className={cn(
                    op.type === "add" &&
                      "bg-emerald-500/20 text-emerald-900 dark:text-emerald-200",
                    op.type === "remove" &&
                      "bg-red-500/20 text-red-900 line-through dark:text-red-200"
                  )}
                >
                  {op.value}
                </span>
              ))}
            </div>
          );
        }

        if (viewMode === "unified") {
          return (
            <pre className="max-h-[420px] overflow-auto rounded-xl border border-black/10 bg-neutral-50/70 p-3.5 font-mono text-xs leading-relaxed text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100">
              {result.unifiedDiff || "No differences."}
            </pre>
          );
        }

        if (viewMode === "inline") {
          return (
            <div className="max-h-[420px] overflow-auto rounded-xl border border-black/10 font-mono text-xs dark:border-white/10">
              {result.ops.map((op, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex gap-3 px-3 py-1",
                    op.type === "add" &&
                      "bg-emerald-500/12 text-emerald-900 dark:text-emerald-200",
                    op.type === "remove" &&
                      "bg-red-500/12 text-red-900 dark:text-red-200"
                  )}
                >
                  <span className="w-4 shrink-0 select-none opacity-60">
                    {op.type === "add" ? "+" : op.type === "remove" ? "-" : " "}
                  </span>
                  <span className="whitespace-pre-wrap break-all">{op.value || " "}</span>
                </div>
              ))}
            </div>
          );
        }

        return (
          <div className="max-h-[420px] overflow-auto rounded-xl border border-black/10 font-mono text-xs dark:border-white/10">
            <table className="w-full border-collapse table-fixed">
              <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                {result.sideBySide.map((row, idx) => (
                  <tr key={idx} id={`diff-row-${idx}`}>
                    <td className="w-9 select-none border-r border-black/[0.06] px-2 py-1 text-right text-[10px] text-neutral-400 dark:border-white/[0.06]">
                      {row.leftNum ?? ""}
                    </td>
                    <td
                      className={cn(
                        "w-1/2 whitespace-pre-wrap break-all border-r border-black/[0.06] px-2.5 py-1 dark:border-white/[0.06]",
                        (row.kind === "remove" || row.kind === "modify") &&
                          "bg-red-500/12 text-red-900 dark:text-red-200"
                      )}
                    >
                      {row.leftText || " "}
                    </td>
                    <td className="w-9 select-none border-r border-black/[0.06] px-2 py-1 text-right text-[10px] text-neutral-400 dark:border-white/[0.06]">
                      {row.rightNum ?? ""}
                    </td>
                    <td
                      className={cn(
                        "w-1/2 whitespace-pre-wrap break-all px-2.5 py-1",
                        (row.kind === "add" || row.kind === "modify") &&
                          "bg-emerald-500/12 text-emerald-900 dark:text-emerald-200"
                      )}
                    >
                      {row.rightText || " "}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }}
    />
  );
}
