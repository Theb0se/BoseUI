"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  FileUp,
  Link2,
  Play,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { cn, copyToClipboard } from "@/lib/utils";
import { trackToolEvent } from "@/lib/analytics";
import type { ToolExampleItem } from "@/tools-lib/types";

export const LARGE_INPUT_BYTE_LIMIT = 1_000_000; // ~1 MB

export interface ToolErrorDetail {
  message: string;
  line?: number;
  column?: number;
}

export interface ToolShellProps<TSettings = Record<string, unknown>> {
  slug: string;
  input: string;
  onInputChange: (value: string) => void;
  output: string;
  error?: ToolErrorDetail | null;
  durationMs?: number | null;
  isProcessing?: boolean;
  examples?: ToolExampleItem[];
  onLoadExample?: (example: ToolExampleItem) => void;
  onRun?: () => void;
  onSwap?: () => void;
  swapDisabled?: boolean;
  downloadFilename?: string;
  downloadMimeType?: string;
  inputLabel?: string;
  outputLabel?: string;
  inputPlaceholder?: string;
  emptyHint?: string;
  readOnlyInput?: boolean;
  hideInputPane?: boolean;
  acceptFileDrop?: boolean;
  fileDropLabel?: string;
  fileReadMode?: "text" | "arrayBuffer";
  onFileLoaded?: (payload: {
    name: string;
    size: number;
    type: string;
    text?: string;
    buffer?: ArrayBuffer;
  }) => void;
  settings?: TSettings;
  onRestoreSettings?: (settings: Partial<TSettings>) => void;
  disablePersistence?: boolean;
  disableInputShare?: boolean;
  securityNotice?: string;
  optionsBar?: React.ReactNode;
  inputHeaderExtra?: React.ReactNode;
  outputHeaderExtra?: React.ReactNode;
  renderInput?: () => React.ReactNode;
  renderOutput?: () => React.ReactNode;
  customRunTrigger?: number;
  largeInputThresholdBytes?: number;
  extraStats?: string;
  customCopyHandler?: () => Promise<boolean> | boolean;
  copyLabel?: string;
  customDownload?: () => void;
  downloadLabel?: string;
}

function getUtf8ByteLength(text: string): number {
  if (!text) return 0;
  return new TextEncoder().encode(text).length;
}

function countLines(text: string): number {
  if (!text) return 0;
  return text.split(/\r\n|\r|\n/).length;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function encodeShareState(payload: unknown): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeShareState(hashToken: string): Record<string, unknown> | null {
  try {
    const normalized = hashToken.replace(/-/g, "+").replace(/_/g, "/");
    const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
    const binary = atob(normalized + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export function ToolShell<TSettings = Record<string, unknown>>({
  slug,
  input,
  onInputChange,
  output,
  error = null,
  durationMs = null,
  isProcessing = false,
  examples = [],
  onLoadExample,
  onRun,
  onSwap,
  swapDisabled = false,
  downloadFilename = `${slug}-output.txt`,
  downloadMimeType = "text/plain;charset=utf-8",
  inputLabel = "Input",
  outputLabel = "Output",
  inputPlaceholder = "Paste or type input here...",
  emptyHint = "Enter input on the left or load an example above to see live output.",
  readOnlyInput = false,
  hideInputPane = false,
  acceptFileDrop = false,
  fileDropLabel = "Drop a file here or click to load locally",
  fileReadMode = "text",
  onFileLoaded,
  settings,
  onRestoreSettings,
  disablePersistence = false,
  disableInputShare = false,
  securityNotice,
  optionsBar,
  inputHeaderExtra,
  outputHeaderExtra,
  renderInput,
  renderOutput,
  largeInputThresholdBytes = LARGE_INPUT_BYTE_LIMIT,
  extraStats,
  customCopyHandler,
  copyLabel = "Copy output",
  customDownload,
  downloadLabel = "Download",
}: ToolShellProps<TSettings>) {
  const inputId = useId();
  const outputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const inputTextareaRef = useRef<HTMLTextAreaElement>(null);

  const [splitPercent, setSplitPercent] = useState(50);
  const [isDraggingDivider, setIsDraggingDivider] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [includeInputInLink, setIncludeInputInLink] = useState(false);
  const [rememberInput, setRememberInput] = useState(false);
  const [exampleMenuOpen, setExampleMenuOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [hasTrackedUse, setHasTrackedUse] = useState(false);

  const inputBytes = useMemo(() => getUtf8ByteLength(input), [input]);
  const outputBytes = useMemo(() => getUtf8ByteLength(output), [output]);
  const inputLines = useMemo(() => countLines(input), [input]);
  const outputLines = useMemo(() => countLines(output), [output]);
  const isLargeInput = inputBytes >= largeInputThresholdBytes;

  // Restore saved "Remember my input" preference & hash state on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Restore URL hash settings (and input only if explicitly shared)
    const rawHash = window.location.hash;
    if (rawHash && rawHash.startsWith("#s=")) {
      const parsed = decodeShareState(rawHash.slice(3));
      if (parsed) {
        if (parsed.settings && onRestoreSettings) {
          onRestoreSettings(parsed.settings as Partial<TSettings>);
        }
        if (
          !disableInputShare &&
          typeof parsed.input === "string" &&
          parsed.input.length > 0
        ) {
          onInputChange(parsed.input);
        }
      }
    }

    // 2. Restore localStorage input ONLY if user previously opted in
    if (!disablePersistence) {
      try {
        const optedIn =
          window.localStorage.getItem(`boseui-tool-remember:${slug}`) === "true";
        if (optedIn) {
          setRememberInput(true);
          if (!rawHash.startsWith("#s=")) {
            const savedInput = window.localStorage.getItem(
              `boseui-tool-input:${slug}`
            );
            if (savedInput !== null) {
              onInputChange(savedInput);
            }
          }
        }
      } catch {
        // Ignore storage errors
      }
    }
    // Run only on mount / slug change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Save input to localStorage only while rememberInput is explicitly enabled
  useEffect(() => {
    if (disablePersistence || typeof window === "undefined") return;
    try {
      if (rememberInput) {
        window.localStorage.setItem(`boseui-tool-remember:${slug}`, "true");
        // Avoid blowing up localStorage quota on huge inputs
        if (input.length <= 250_000) {
          window.localStorage.setItem(`boseui-tool-input:${slug}`, input);
        }
      } else {
        window.localStorage.removeItem(`boseui-tool-remember:${slug}`);
        window.localStorage.removeItem(`boseui-tool-input:${slug}`);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [rememberInput, input, slug, disablePersistence]);

  // Listen for external example-load events from the page template's Examples section
  useEffect(() => {
    const handleExternalExample = (event: Event) => {
      const custom = event as CustomEvent<{ slug: string; example: ToolExampleItem }>;
      if (custom.detail?.slug !== slug) return;
      if (onLoadExample) {
        onLoadExample(custom.detail.example);
      } else {
        onInputChange(custom.detail.example.input);
      }
      trackToolEvent("example_loaded", slug);
      setStatusMessage(`Loaded example: ${custom.detail.example.label}`);
      inputTextareaRef.current?.focus();
    };
    window.addEventListener("boseui:load-tool-example", handleExternalExample);
    return () =>
      window.removeEventListener("boseui:load-tool-example", handleExternalExample);
  }, [slug, onLoadExample, onInputChange]);

  // Track first meaningful tool interaction once per mount
  useEffect(() => {
    if (!hasTrackedUse && (input.trim().length > 0 || output.trim().length > 0)) {
      setHasTrackedUse(true);
      trackToolEvent("tool_used", slug);
    }
  }, [hasTrackedUse, input, output, slug]);

  // Resizable divider drag logic
  useEffect(() => {
    if (!isDraggingDivider) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (!splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(75, Math.max(25, Math.round(pct))));
    };

    const handlePointerUp = () => {
      setIsDraggingDivider(false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isDraggingDivider]);

  const handleCopyOutput = useCallback(async () => {
    if (customCopyHandler) {
      const ok = await customCopyHandler();
      if (ok) {
        setCopiedOutput(true);
        trackToolEvent("copy_output", slug);
        setStatusMessage("Output copied to clipboard.");
        setTimeout(() => setCopiedOutput(false), 1600);
      }
      return;
    }
    if (!output) return;
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopiedOutput(true);
      trackToolEvent("copy_output", slug);
      setStatusMessage("Output copied to clipboard.");
      setTimeout(() => setCopiedOutput(false), 1600);
    }
  }, [customCopyHandler, output, slug]);

  const handlePaste = useCallback(async () => {
    try {
      if (!navigator.clipboard?.readText) {
        setFileError("Clipboard read is unavailable in this browser. Use Ctrl/Cmd+V.");
        return;
      }
      const text = await navigator.clipboard.readText();
      setFileError(null);
      onInputChange(text);
      setStatusMessage("Pasted text from clipboard.");
    } catch {
      setFileError("Clipboard permission denied. Press Ctrl/Cmd+V inside the input box.");
    }
  }, [onInputChange]);

  const handleClear = useCallback(() => {
    onInputChange("");
    setFileError(null);
    setStatusMessage("Input cleared.");
    inputTextareaRef.current?.focus();
  }, [onInputChange]);

  const handleDownload = useCallback(() => {
    if (customDownload) {
      customDownload();
      setStatusMessage(`Downloaded ${downloadFilename}.`);
      return;
    }
    if (!output) return;
    const blob = new Blob([output], { type: downloadMimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = downloadFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMessage(`Downloaded ${downloadFilename}.`);
  }, [customDownload, output, downloadFilename, downloadMimeType]);

  const handlePickExample = useCallback(
    (example: ToolExampleItem) => {
      if (onLoadExample) {
        onLoadExample(example);
      } else {
        onInputChange(example.input);
      }
      setExampleMenuOpen(false);
      trackToolEvent("example_loaded", slug);
      setStatusMessage(`Loaded example: ${example.label}`);
    },
    [onLoadExample, onInputChange, slug]
  );

  const handleCopyShareLink = useCallback(async () => {
    if (typeof window === "undefined") return;
    const payload: Record<string, unknown> = {
      settings: settings ?? {},
    };
    if (includeInputInLink && !disableInputShare && input) {
      payload.input = input;
    }
    const token = encodeShareState(payload);
    const shareUrl = `${window.location.origin}${window.location.pathname}#s=${token}`;
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopiedLink(true);
      setShareMenuOpen(false);
      setStatusMessage(
        includeInputInLink && !disableInputShare
          ? "Share link with input copied."
          : "Settings share link copied."
      );
      setTimeout(() => setCopiedLink(false), 1800);
    }
  }, [settings, includeInputInLink, disableInputShare, input]);

  const readDroppedFile = useCallback(
    (file: File) => {
      setFileError(null);
      const reader = new FileReader();
      reader.onerror = () => {
        setFileError(`Could not read file "${file.name}".`);
      };
      reader.onload = () => {
        if (fileReadMode === "arrayBuffer") {
          const buffer = reader.result as ArrayBuffer;
          if (onFileLoaded) {
            onFileLoaded({
              name: file.name,
              size: file.size,
              type: file.type,
              buffer,
            });
          }
        } else {
          const text = typeof reader.result === "string" ? reader.result : "";
          if (onFileLoaded) {
            onFileLoaded({
              name: file.name,
              size: file.size,
              type: file.type,
              text,
            });
          } else {
            onInputChange(text);
          }
        }
        setStatusMessage(`Loaded local file ${file.name} (${formatBytes(file.size)}).`);
      };

      if (fileReadMode === "arrayBuffer") {
        reader.readAsArrayBuffer(file);
      } else {
        reader.readAsText(file);
      }
    },
    [fileReadMode, onFileLoaded, onInputChange]
  );

  // Global tool keyboard shortcuts: Cmd/Ctrl+Enter runs, Cmd/Ctrl+Shift+C copies output
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        if (onRun) {
          e.preventDefault();
          onRun();
          setStatusMessage("Executed tool.");
        }
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "c"
      ) {
        if (output) {
          e.preventDefault();
          void handleCopyOutput();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onRun, output, handleCopyOutput]);

  const toolbarBtnClass =
    "inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/10 bg-white px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:border-black/25 hover:bg-neutral-50 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 disabled:pointer-events-none disabled:opacity-40 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-white/25 dark:hover:bg-neutral-900 dark:hover:text-white dark:focus-visible:ring-white";

  return (
    <section
      aria-label={`${slug} workspace`}
      className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xs dark:border-white/10 dark:bg-[#0A0A0A]"
    >
      {/* Privacy + Security Notice Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] bg-neutral-50/80 px-4 py-2 text-[11px] dark:border-white/[0.08] dark:bg-neutral-950">
        <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-neutral-900 dark:text-white" />
          <span>Runs in your browser. Nothing is uploaded.</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!disablePersistence && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-neutral-600 select-none dark:text-neutral-400">
              <input
                type="checkbox"
                checked={rememberInput}
                onChange={(e) => setRememberInput(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900 dark:border-neutral-700 dark:accent-white"
              />
              <span>Remember my input</span>
            </label>
          )}

          {/* Share link popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShareMenuOpen((o) => !o)}
              aria-expanded={shareMenuOpen}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-neutral-600 transition-colors hover:bg-black/[0.05] hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white dark:focus-visible:ring-white"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3 w-3" />
                  <span>Copy link</span>
                </>
              )}
            </button>

            {shareMenuOpen && (
              <div
                role="dialog"
                aria-label="Share tool settings link"
                className="absolute right-0 top-full z-30 mt-1.5 w-72 rounded-xl border border-black/15 bg-white p-3.5 shadow-lg dark:border-white/15 dark:bg-neutral-950"
              >
                <p className="text-xs font-semibold text-neutral-950 dark:text-white">
                  Shareable settings link
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                  Encodes your current options in the URL hash. Your input stays private unless you check below.
                </p>

                {!disableInputShare && (
                  <div className="mt-2.5 space-y-1.5 rounded-lg border border-black/10 bg-neutral-50 p-2 dark:border-white/10 dark:bg-neutral-900">
                    <label className="flex cursor-pointer items-center gap-2 text-[11px] font-medium text-neutral-800 dark:text-neutral-200">
                      <input
                        type="checkbox"
                        checked={includeInputInLink}
                        onChange={(e) => setIncludeInputInLink(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-neutral-900 dark:accent-white"
                      />
                      <span>Include input in link</span>
                    </label>
                    {includeInputInLink && (
                      <p className="text-[10px] leading-snug text-amber-700 dark:text-amber-300">
                        Warning: Anyone with this URL can read your input. Do not include secrets or private data.
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShareMenuOpen(false)}
                    className="rounded-lg px-2.5 py-1 text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="rounded-lg bg-neutral-950 px-3 py-1 text-[11px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                  >
                    Copy URL
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Optional Security Warning Banner (e.g. JWT Decoder) */}
      {securityNotice && (
        <div
          role="note"
          className="flex items-center gap-2 border-b border-black/[0.08] bg-neutral-100/70 px-4 py-2 text-xs text-neutral-800 dark:border-white/[0.08] dark:bg-neutral-900/70 dark:text-neutral-200"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{securityNotice}</span>
        </div>
      )}

      {/* Main Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] px-4 py-2.5 dark:border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-1.5">
          {!readOnlyInput && !hideInputPane && (
            <>
              <button
                type="button"
                onClick={handlePaste}
                className={toolbarBtnClass}
                title="Paste from clipboard"
              >
                <ClipboardPaste className="h-3.5 w-3.5" />
                <span>Paste</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={!input}
                className={toolbarBtnClass}
                title="Clear input"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </>
          )}

          {examples.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (examples.length === 1) {
                    handlePickExample(examples[0]);
                  } else {
                    setExampleMenuOpen((o) => !o);
                  }
                }}
                aria-expanded={examples.length > 1 ? exampleMenuOpen : undefined}
                className={toolbarBtnClass}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load example</span>
              </button>

              {examples.length > 1 && exampleMenuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full z-30 mt-1.5 min-w-[180px] rounded-xl border border-black/15 bg-white p-1 shadow-lg dark:border-white/15 dark:bg-neutral-950"
                >
                  {examples.map((ex) => (
                    <button
                      key={ex.label}
                      type="button"
                      role="menuitem"
                      onClick={() => handlePickExample(ex)}
                      className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white"
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {onSwap && (
            <button
              type="button"
              onClick={onSwap}
              disabled={swapDisabled}
              className={toolbarBtnClass}
              title="Swap input and output / reverse direction"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Swap</span>
            </button>
          )}

          {onRun && (isLargeInput || readOnlyInput) && (
            <button
              type="button"
              onClick={onRun}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-neutral-950 px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:focus-visible:ring-white"
            >
              <Play className="h-3 w-3" />
              <span>Run</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyOutput}
            disabled={!output && !customCopyHandler}
            className={toolbarBtnClass}
            title="Copy output (Cmd/Ctrl+Shift+C)"
          >
            {copiedOutput ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{copyLabel}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!output && !customDownload}
            className={toolbarBtnClass}
            title="Download output as file"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{downloadLabel}</span>
          </button>
        </div>
      </div>

      {/* Tool-specific options bar */}
      {optionsBar && (
        <div className="flex flex-wrap items-center gap-2 border-b border-black/[0.08] bg-neutral-50/50 px-4 py-2.5 dark:border-white/[0.08] dark:bg-neutral-950/60">
          {optionsBar}
        </div>
      )}

      {/* Large input notice */}
      {isLargeInput && onRun && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] bg-neutral-100/70 px-4 py-2 text-xs text-neutral-700 dark:border-white/[0.08] dark:bg-neutral-900/70 dark:text-neutral-300">
          <span>
            Large input ({formatBytes(inputBytes)}) — live auto-run is paused to keep typing smooth. Press Run or Cmd/Ctrl+Enter.
          </span>
          <button
            type="button"
            onClick={onRun}
            className="inline-flex h-7 items-center gap-1.5 rounded-md bg-neutral-950 px-2.5 text-[11px] font-medium text-white dark:bg-white dark:text-black"
          >
            <Play className="h-3 w-3" />
            <span>Run now</span>
          </button>
        </div>
      )}

      {/* Two-pane workspace */}
      <div
        ref={splitContainerRef}
        className={cn(
          "flex flex-col",
          !hideInputPane && "lg:flex-row"
        )}
      >
        {/* Left: Input Pane */}
        {!hideInputPane && (
          <div
            style={{ flexBasis: `${splitPercent}%` }}
            onDragOver={(e) => {
              if (!acceptFileDrop) return;
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              if (!acceptFileDrop) return;
              e.preventDefault();
              setIsDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) readDroppedFile(file);
            }}
            className={cn(
              "flex min-w-0 flex-col border-b border-black/[0.08] dark:border-white/[0.08] lg:border-b-0",
              isDragOver && "bg-neutral-100/80 dark:bg-neutral-900/80"
            )}
          >
            <div className="flex min-h-[38px] items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-1.5 dark:border-white/[0.06]">
              <label
                htmlFor={inputId}
                className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400"
              >
                {inputLabel}
              </label>

              <div className="flex items-center gap-2">
                {inputHeaderExtra}
                {acceptFileDrop && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="sr-only"
                      aria-label={fileDropLabel}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) readDroppedFile(file);
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-md border border-black/10 px-2 py-0.5 text-[11px] text-neutral-600 transition-colors hover:border-black/25 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 dark:border-white/10 dark:text-neutral-400 dark:hover:border-white/25 dark:hover:text-white dark:focus-visible:ring-white"
                    >
                      <FileUp className="h-3 w-3" />
                      <span>Load file</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {renderInput ? (
              <div className="flex-1 p-4">{renderInput()}</div>
            ) : (
              <textarea
                id={inputId}
                ref={inputTextareaRef}
                value={input}
                onChange={(e) => {
                  setFileError(null);
                  onInputChange(e.target.value);
                }}
                readOnly={readOnlyInput}
                spellCheck={false}
                placeholder={inputPlaceholder}
                className="min-h-[280px] w-full flex-1 resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-neutral-950 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500 lg:min-h-[380px]"
              />
            )}

            {acceptFileDrop && (
              <div className="border-t border-black/[0.05] px-4 py-1.5 text-[11px] text-neutral-400 dark:border-white/[0.05] dark:text-neutral-500">
                {fileDropLabel}
              </div>
            )}
          </div>
        )}

        {/* Desktop Resizable Divider */}
        {!hideInputPane && (
          <div
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-label="Resize input and output panes"
            aria-valuenow={splitPercent}
            aria-valuemin={25}
            aria-valuemax={75}
            onPointerDown={(e) => {
              e.preventDefault();
              setIsDraggingDivider(true);
            }}
            onDoubleClick={() => setSplitPercent(50)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                setSplitPercent((p) => Math.max(25, p - 4));
              } else if (e.key === "ArrowRight") {
                e.preventDefault();
                setSplitPercent((p) => Math.min(75, p + 4));
              } else if (e.key === "Home") {
                e.preventDefault();
                setSplitPercent(50);
              }
            }}
            title="Drag or use Left/Right arrows to resize panes (double-click to reset)"
            className={cn(
              "hidden w-2 shrink-0 cursor-col-resize items-center justify-center border-x border-black/[0.06] bg-neutral-50/70 transition-colors hover:bg-neutral-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 dark:border-white/[0.06] dark:bg-neutral-950 dark:hover:bg-neutral-800 dark:focus-visible:ring-white lg:flex",
              isDraggingDivider && "bg-neutral-200 dark:bg-neutral-800"
            )}
          >
            <div className="h-8 w-0.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
          </div>
        )}

        {/* Right: Output Pane */}
        <div
          style={hideInputPane ? undefined : { flexBasis: `${100 - splitPercent}%` }}
          className="flex min-w-0 flex-1 flex-col"
        >
          <div className="flex min-h-[38px] items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-1.5 dark:border-white/[0.06]">
            <label
              htmlFor={outputId}
              className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400"
            >
              {outputLabel}
            </label>
            <div className="flex items-center gap-2">
              {isProcessing && (
                <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                  Processing...
                </span>
              )}
              {outputHeaderExtra}
            </div>
          </div>

          {/* Visible Error Banner without blocking typing */}
          {(error || fileError) && (
            <div
              role="alert"
              className="border-b border-red-500/25 bg-red-500/[0.07] px-4 py-2.5 text-xs text-red-700 dark:border-red-400/25 dark:bg-red-500/10 dark:text-red-300"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <div className="min-w-0 font-mono text-[12px] leading-relaxed">
                  {fileError ? (
                    <span>{fileError}</span>
                  ) : (
                    <>
                      <span>{error?.message}</span>
                      {(error?.line !== undefined || error?.column !== undefined) && (
                        <span className="ml-2 inline-block rounded border border-red-500/30 px-1.5 py-0.5 text-[10px]">
                          Line {error?.line ?? "?"}, Col {error?.column ?? "?"}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Output Body */}
          <div className="flex-1">
            {renderOutput ? (
              <div id={outputId} className="min-h-[280px] p-4 lg:min-h-[380px]">
                {output || error ? (
                  renderOutput()
                ) : (
                  <div className="flex h-full min-h-[240px] items-center justify-center rounded-xl border border-dashed border-black/10 p-6 text-center dark:border-white/10">
                    <p className="max-w-sm text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                      {emptyHint}
                    </p>
                  </div>
                )}
              </div>
            ) : !output && !error ? (
              <div className="flex min-h-[280px] items-center justify-center p-6 text-center lg:min-h-[380px]">
                <p className="max-w-sm text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                  {emptyHint}
                </p>
              </div>
            ) : (
              <textarea
                id={outputId}
                value={output}
                readOnly
                spellCheck={false}
                aria-label={outputLabel}
                className="min-h-[280px] w-full flex-1 resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-neutral-950 focus:outline-none dark:text-neutral-100 lg:min-h-[380px]"
              />
            )}
          </div>
        </div>
      </div>

      {/* Bottom Stats Line + Accessible Live Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.08] bg-neutral-50/60 px-4 py-2 font-mono text-[11px] tabular-nums text-neutral-500 dark:border-white/[0.08] dark:bg-neutral-950/60 dark:text-neutral-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {!hideInputPane && (
            <span>
              In: {input.length.toLocaleString()} chars · {formatBytes(inputBytes)} ·{" "}
              {inputLines.toLocaleString()} {inputLines === 1 ? "line" : "lines"}
            </span>
          )}
          <span>
            Out: {output.length.toLocaleString()} chars · {formatBytes(outputBytes)} ·{" "}
            {outputLines.toLocaleString()} {outputLines === 1 ? "line" : "lines"}
          </span>
          {durationMs !== null && (
            <span>Time: {durationMs < 0.1 ? "<0.1" : durationMs.toFixed(1)} ms</span>
          )}
          {extraStats && <span>{extraStats}</span>}
        </div>

        <div className="flex items-center gap-3 text-[10px] text-neutral-400 dark:text-neutral-500">
          <span>Cmd/Ctrl+Enter Run</span>
          <span>Cmd/Ctrl+Shift+C Copy</span>
        </div>

        <span className="sr-only" aria-live="polite" role="status">
          {error ? `Error: ${error.message}` : statusMessage}
        </span>
      </div>
    </section>
  );
}
