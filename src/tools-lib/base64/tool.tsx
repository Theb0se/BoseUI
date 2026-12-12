"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { LARGE_INPUT_BYTE_LIMIT, ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  encodeBinaryFileToBase64,
  processBase64Text,
  type Base64Mode,
  type Base64Result,
} from "./logic";

const TOOL_META = getToolBySlug("base64")!;

interface Base64Settings {
  mode: Base64Mode;
  urlSafe: boolean;
  omitPadding: boolean;
  asDataUrl: boolean;
}

export default function Base64Tool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Base64Mode>("encode");
  const [urlSafe, setUrlSafe] = useState(false);
  const [omitPadding, setOmitPadding] = useState(false);
  const [asDataUrl, setAsDataUrl] = useState(false);
  const [loadedFile, setLoadedFile] = useState<{
    name: string;
    size: number;
    type: string;
    buffer: ArrayBuffer;
  } | null>(null);
  const [result, setResult] = useState<Base64Result | null>(null);

  const runConversion = useCallback(() => {
    if (loadedFile && mode === "encode") {
      setResult(
        encodeBinaryFileToBase64(loadedFile.buffer, loadedFile.type, {
          urlSafe,
          omitPadding,
          asDataUrl,
        })
      );
      return;
    }

    setResult(
      processBase64Text(input, {
        mode,
        urlSafe,
        omitPadding,
        dataUrlMime: mode === "encode" && asDataUrl ? "text/plain;charset=utf-8" : undefined,
      })
    );
  }, [input, loadedFile, mode, urlSafe, omitPadding, asDataUrl]);

  useEffect(() => {
    const byteLen = new TextEncoder().encode(input).length;
    if (byteLen >= LARGE_INPUT_BYTE_LIMIT) return;
    const timer = setTimeout(runConversion, 150);
    return () => clearTimeout(timer);
  }, [input, runConversion]);

  const handleInputChange = useCallback((next: string) => {
    setLoadedFile(null);
    setInput(next);
  }, []);

  const handleSwap = useCallback(() => {
    if (!result?.ok) return;
    const nextMode: Base64Mode = mode === "encode" ? "decode" : "encode";
    setLoadedFile(null);
    setMode(nextMode);
    if (result.output) {
      setInput(result.output);
    }
  }, [mode, result]);

  const handleFileLoaded = useCallback(
    (payload: {
      name: string;
      size: number;
      type: string;
      buffer?: ArrayBuffer;
    }) => {
      if (!payload.buffer) return;
      setMode("encode");
      setLoadedFile({
        name: payload.name,
        size: payload.size,
        type: payload.type || "application/octet-stream",
        buffer: payload.buffer,
      });
      if (payload.type.startsWith("image/")) {
        setAsDataUrl(true);
      }
      setInput(`[Local file loaded: ${payload.name} (${payload.size.toLocaleString()} bytes)]`);
    },
    []
  );

  const imagePreviewUrl = useMemo(() => {
    if (mode === "encode" && result?.isImageDataUrl && result.output.startsWith("data:image/")) {
      return result.output;
    }
    if (mode === "decode" && input.trim().startsWith("data:image/")) {
      return input.trim();
    }
    return null;
  }, [mode, result, input]);

  const settings = useMemo<Base64Settings>(
    () => ({ mode, urlSafe, omitPadding, asDataUrl }),
    [mode, urlSafe, omitPadding, asDataUrl]
  );

  const handleRestoreSettings = useCallback((saved: Partial<Base64Settings>) => {
    if (saved.mode === "encode" || saved.mode === "decode") setMode(saved.mode);
    if (typeof saved.urlSafe === "boolean") setUrlSafe(saved.urlSafe);
    if (typeof saved.omitPadding === "boolean") setOmitPadding(saved.omitPadding);
    if (typeof saved.asDataUrl === "boolean") setAsDataUrl(saved.asDataUrl);
  }, []);

  const optionsBar = (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Base64 mode"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["encode", "decode"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setLoadedFile(null);
              setMode(m);
            }}
            aria-pressed={mode === m}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors",
              mode === m
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {m}
          </button>
        ))}
      </div>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
        <input
          type="checkbox"
          checked={urlSafe}
          onChange={(e) => setUrlSafe(e.target.checked)}
          className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
        />
        <span>URL-safe (- / _)</span>
      </label>

      {mode === "encode" && (
        <>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
            <input
              type="checkbox"
              checked={omitPadding}
              onChange={(e) => setOmitPadding(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
            />
            <span>Omit = padding</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
            <input
              type="checkbox"
              checked={asDataUrl}
              onChange={(e) => setAsDataUrl(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
            />
            <span>Data URL prefix</span>
          </label>
        </>
      )}
    </div>
  );

  return (
    <ToolShell<Base64Settings>
      slug="base64"
      input={input}
      onInputChange={handleInputChange}
      output={result?.output ?? ""}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        setLoadedFile(null);
        if (ex.label === "Decode Base64") {
          setMode("decode");
        } else if (ex.label === "URL-Safe Token") {
          setMode("encode");
          setUrlSafe(true);
        } else {
          setMode("encode");
          setUrlSafe(false);
        }
        setInput(ex.input);
      }}
      onRun={runConversion}
      onSwap={handleSwap}
      swapDisabled={!result?.ok || !result?.output}
      downloadFilename={mode === "encode" ? "encoded-base64.txt" : "decoded-utf8.txt"}
      inputLabel={mode === "encode" ? "Text or File Input" : "Base64 Input"}
      outputLabel={mode === "encode" ? "Base64 Output" : "Decoded UTF-8 Output"}
      inputPlaceholder={
        mode === "encode"
          ? "Type UTF-8 text or drop any local file..."
          : "Paste Base64, Base64URL, or a data:...;base64,... string..."
      }
      emptyHint="Type text, paste Base64, or drop an image or file locally on the left."
      acceptFileDrop
      fileReadMode="arrayBuffer"
      fileDropLabel="Drop any file (text, PNG, SVG, binary) to encode locally"
      onFileLoaded={handleFileLoaded}
      settings={settings}
      onRestoreSettings={handleRestoreSettings}
      optionsBar={optionsBar}
      renderOutput={
        imagePreviewUrl
          ? () => (
              <div className="space-y-4">
                <div className="rounded-xl border border-black/10 bg-neutral-50 p-3 dark:border-white/10 dark:bg-neutral-950">
                  <div className="mb-2 font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                    Image preview ({result?.detectedMime || "image"})
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreviewUrl}
                    alt="Decoded Base64 image preview"
                    className="max-h-48 rounded-lg border border-black/10 object-contain dark:border-white/10"
                  />
                </div>
                <textarea
                  readOnly
                  value={result?.output ?? ""}
                  aria-label="Base64 Data URL output"
                  className="min-h-[180px] w-full resize-y rounded-xl border border-black/10 bg-transparent p-3 font-mono text-xs text-neutral-950 focus:outline-none dark:border-white/10 dark:text-neutral-100"
                />
              </div>
            )
          : undefined
      }
    />
  );
}
