"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn, copyToClipboard } from "@/lib/utils";
import {
  compareDigests,
  computeHashFromBytes,
  computeHashFromText,
  type HashAlgorithm,
  type HashOutputFormat,
  type HashResult,
} from "./logic";

const TOOL_META = getToolBySlug("hash-generator")!;

interface HashSettings {
  algorithm: HashAlgorithm;
  format: HashOutputFormat;
  hmacEnabled: boolean;
}

export default function HashGeneratorTool() {
  const [input, setInput] = useState("");
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>("SHA-256");
  const [format, setFormat] = useState<HashOutputFormat>("hex");
  const [hmacEnabled, setHmacEnabled] = useState(false);
  const [hmacSecret, setHmacSecret] = useState("");
  const [compareValue, setCompareValue] = useState("");
  const [loadedFile, setLoadedFile] = useState<{
    name: string;
    size: number;
    bytes: Uint8Array;
  } | null>(null);
  const [result, setResult] = useState<HashResult | null>(null);
  const [copiedAlg, setCopiedAlg] = useState<string | null>(null);

  const runHash = useCallback(async () => {
    const opts = { algorithm, format, hmacEnabled, hmacSecret };
    if (loadedFile) {
      const next = await computeHashFromBytes(loadedFile.bytes, opts);
      setResult(next);
      return;
    }
    const next = await computeHashFromText(input, opts);
    setResult(next);
  }, [input, loadedFile, algorithm, format, hmacEnabled, hmacSecret]);

  useEffect(() => {
    const byteLen = new TextEncoder().encode(input).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) return;
    const timer = setTimeout(() => {
      void runHash();
    }, 150);
    return () => clearTimeout(timer);
  }, [input, runHash]);

  const compareStatus = useMemo(() => {
    return compareDigests(result?.digest ?? "", compareValue, format);
  }, [result?.digest, compareValue, format]);

  const settings = useMemo<HashSettings>(
    () => ({ algorithm, format, hmacEnabled }),
    [algorithm, format, hmacEnabled]
  );

  const handleRestoreSettings = useCallback((saved: Partial<HashSettings>) => {
    if (
      saved.algorithm === "SHA-1" ||
      saved.algorithm === "SHA-256" ||
      saved.algorithm === "SHA-384" ||
      saved.algorithm === "SHA-512"
    ) {
      setAlgorithm(saved.algorithm);
    }
    if (saved.format === "hex" || saved.format === "HEX" || saved.format === "base64") {
      setFormat(saved.format);
    }
    if (typeof saved.hmacEnabled === "boolean") setHmacEnabled(saved.hmacEnabled);
  }, []);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Hash algorithm"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const).map((alg) => (
          <button
            key={alg}
            type="button"
            onClick={() => setAlgorithm(alg)}
            aria-pressed={algorithm === alg}
            className={cn(
              "rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors",
              algorithm === alg
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {alg}
          </button>
        ))}
      </div>

      <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
        <span>Format</span>
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value as HashOutputFormat)}
          className="h-7 rounded-md border border-black/10 bg-white px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        >
          <option value="hex">hex (lower)</option>
          <option value="HEX">HEX (upper)</option>
          <option value="base64">Base64</option>
        </select>
      </label>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={hmacEnabled}
          onChange={(e) => setHmacEnabled(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>HMAC</span>
      </label>

      {hmacEnabled && (
        <input
          type="password"
          value={hmacSecret}
          onChange={(e) => setHmacSecret(e.target.value)}
          placeholder="HMAC secret key (kept local)"
          aria-label="HMAC secret key"
          className="h-7 w-56 rounded-md border border-black/10 bg-white px-2.5 font-mono text-xs text-neutral-950 placeholder:text-neutral-400 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        />
      )}
    </div>
  );

  const outputEntries = result?.allDigests
    ? (Object.entries(result.allDigests) as [HashAlgorithm, string][])
    : [];

  return (
    <ToolShell<HashSettings>
      slug="hash-generator"
      input={input}
      onInputChange={(val) => {
        setLoadedFile(null);
        setInput(val);
      }}
      output={result?.digest ?? ""}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onRun={() => void runHash()}
      downloadFilename={`checksum-${algorithm.toLowerCase()}.txt`}
      inputLabel="Text or Local File"
      outputLabel={`${hmacEnabled ? "HMAC-" : ""}${algorithm} Digest`}
      inputPlaceholder="Type text or drop any local file to hash its exact bytes..."
      emptyHint="Type text or drop a local file on the left to compute SHA-1, SHA-256, SHA-384, SHA-512, or HMAC digests."
      acceptFileDrop
      fileReadMode="arrayBuffer"
      fileDropLabel="Drop any file here to compute local SHA checksums"
      onFileLoaded={(payload) => {
        if (!payload.buffer) return;
        const bytes = new Uint8Array(payload.buffer);
        setLoadedFile({ name: payload.name, size: payload.size, bytes });
        setInput(`[Local file: ${payload.name} (${payload.size.toLocaleString()} bytes)]`);
      }}
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderOutput={() => (
        <div className="space-y-4">
          {/* Primary + All Digests */}
          <div className="divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10 dark:divide-white/[0.06] dark:border-white/10">
            {outputEntries.map(([alg, digest]) => (
              <div
                key={alg}
                className={cn(
                  "flex items-center justify-between gap-3 px-3.5 py-2.5",
                  alg === algorithm && "bg-neutral-50/90 dark:bg-neutral-900/50"
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                    <span>{hmacEnabled ? `HMAC-${alg}` : alg}</span>
                    {alg === algorithm && (
                      <span className="rounded border border-black/15 px-1 py-px text-[9px] uppercase text-neutral-800 dark:border-white/15 dark:text-neutral-200">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 break-all font-mono text-xs text-neutral-950 dark:text-white">
                    {digest}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyToClipboard(digest);
                    if (ok) {
                      setCopiedAlg(alg);
                      setTimeout(() => setCopiedAlg(null), 1400);
                    }
                  }}
                  aria-label={`Copy ${alg} digest`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-black/10 text-neutral-500 transition-colors hover:border-black/25 hover:text-neutral-950 dark:border-white/10 dark:text-neutral-400 dark:hover:border-white/25 dark:hover:text-white"
                >
                  {copiedAlg === alg ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>

          {/* Compare Checksum Box */}
          <div className="rounded-xl border border-black/10 p-3.5 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="hash-compare-input"
                className="text-xs font-medium text-neutral-800 dark:text-neutral-200"
              >
                Compare against expected {algorithm} digest
              </label>
              {compareStatus !== "empty" && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-medium",
                    compareStatus === "match"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-red-500/15 text-red-700 dark:text-red-300"
                  )}
                >
                  {compareStatus === "match" ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Match</span>
                    </>
                  ) : (
                    <>
                      <X className="h-3 w-3" />
                      <span>Mismatch</span>
                    </>
                  )}
                </span>
              )}
            </div>
            <input
              id="hash-compare-input"
              type="text"
              value={compareValue}
              onChange={(e) => setCompareValue(e.target.value)}
              placeholder={`Paste expected ${algorithm} checksum...`}
              className="mt-2 h-8 w-full rounded-lg border border-black/10 bg-transparent px-2.5 font-mono text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:text-white dark:focus:border-white"
            />
          </div>
        </div>
      )}
    />
  );
}
