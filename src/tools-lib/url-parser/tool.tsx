"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Check, Copy, Plus, Trash2 } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn, copyToClipboard } from "@/lib/utils";
import {
  buildQueryString,
  parseUrlDetails,
  type QueryBuilderRow,
  type UtmFields,
} from "./logic";

const TOOL_META = getToolBySlug("url-parser")!;

type TabMode = "parser" | "builder";

export default function UrlParserTool() {
  const [tab, setTab] = useState<TabMode>("parser");
  const [urlInput, setUrlInput] = useState(
    "https://boseui.site:443/tools?q=json+formatter&tag=react#examples"
  );
  const [baseUrl, setBaseUrl] = useState("https://boseui.site/tools");
  const [rows, setRows] = useState<QueryBuilderRow[]>([
    { id: "r1", key: "q", value: "json formatter" },
    { id: "r2", key: "view", value: "cards" },
  ]);
  const [utm, setUtm] = useState<UtmFields>({
    source: "newsletter",
    medium: "email",
    campaign: "tools_launch",
    term: "",
    content: "",
  });
  const [normalizeUtm, setNormalizeUtm] = useState(true);
  const [copiedPart, setCopiedPart] = useState<string | null>(null);

  const parsed = useMemo(() => parseUrlDetails(urlInput), [urlInput]);
  const built = useMemo(
    () =>
      buildQueryString({
        baseUrl,
        rows,
        utm,
        normalizeUtmLowercase: normalizeUtm,
      }),
    [baseUrl, rows, utm, normalizeUtm]
  );

  const handleCopyPart = useCallback(async (label: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedPart(label);
      setTimeout(() => setCopiedPart(null), 1400);
    }
  }, []);

  const parserParts = useMemo(() => {
    if (!parsed.ok || !urlInput.trim()) return [];
    return [
      { label: "Protocol", value: parsed.protocol },
      { label: "Username", value: parsed.username || "—" },
      { label: "Host", value: parsed.host },
      { label: "Port", value: parsed.port },
      { label: "Path", value: parsed.pathname },
      { label: "Query", value: parsed.search || "—" },
      { label: "Hash", value: parsed.hash || "—" },
    ];
  }, [parsed, urlInput]);

  const outputText =
    tab === "parser"
      ? parserParts.map((p) => `${p.label}: ${p.value}`).join("\n")
      : built.fullUrl || built.queryString;

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="URL tool mode"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(
          [
            { id: "parser", label: "URL Parser" },
            { id: "builder", label: "Query String Builder" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-md px-3 py-1 text-xs font-medium transition-colors",
              tab === t.id
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "builder" && (
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-700 select-none dark:text-neutral-300">
          <input
            type="checkbox"
            checked={normalizeUtm}
            onChange={(e) => setNormalizeUtm(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-neutral-950 dark:accent-white"
          />
          <span>Lowercase &amp; hyphenate UTM values</span>
        </label>
      )}
    </div>
  );

  return (
    <ToolShell
      slug="url-parser"
      input={tab === "parser" ? urlInput : built.fullUrl}
      onInputChange={(val) => {
        if (tab === "parser") setUrlInput(val);
        else setBaseUrl(val);
      }}
      output={outputText}
      error={
        tab === "parser"
          ? parsed.error
            ? { message: parsed.error }
            : null
          : built.error
            ? { message: built.error }
            : null
      }
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        setTab("parser");
        setUrlInput(ex.input);
      }}
      downloadFilename="url-parts.txt"
      inputLabel={tab === "parser" ? "URL Input" : "Base URL, Params & UTM Builder"}
      outputLabel={tab === "parser" ? "Parsed URL Components" : "Encoded URL & Query String"}
      optionsBar={optionsBar}
      renderInput={() =>
        tab === "parser" ? (
          <div className="space-y-3">
            <textarea
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              spellCheck={false}
              placeholder="https://example.com:8080/path?key=value#hash"
              className="min-h-[160px] w-full resize-y rounded-xl border border-black/10 bg-transparent p-3 font-mono text-xs leading-relaxed text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:text-neutral-100"
            />
            {parsed.isRelativeWarning && (
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                Relative URL detected (no scheme/host). Parsed against a placeholder origin.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <label className="block space-y-1">
              <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                Base URL
              </span>
              <input
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://boseui.site/tools"
                className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
              />
            </label>

            {/* Query Parameter Rows */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                  Query Parameters
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setRows((prev) => [
                      ...prev,
                      { id: String(Date.now()), key: "", value: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-black/10 px-2 py-0.5 text-[11px] text-neutral-700 hover:border-black/25 dark:border-white/10 dark:text-neutral-300"
                >
                  <Plus className="h-3 w-3" />
                  Add row
                </button>
              </div>
              {rows.map((row) => (
                <div key={row.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.key}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r) => (r.id === row.id ? { ...r, key: e.target.value } : r))
                      )
                    }
                    placeholder="key"
                    aria-label="Query key"
                    className="h-8 w-1/3 rounded-md border border-black/10 bg-transparent px-2.5 font-mono text-xs text-neutral-950 dark:border-white/10 dark:text-white"
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r) => (r.id === row.id ? { ...r, value: e.target.value } : r))
                      )
                    }
                    placeholder="value"
                    aria-label="Query value"
                    className="h-8 flex-1 rounded-md border border-black/10 bg-transparent px-2.5 font-mono text-xs text-neutral-950 dark:border-white/10 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                    aria-label="Remove query row"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-black/10 text-neutral-500 hover:text-neutral-950 dark:border-white/10 dark:hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* UTM Builder */}
            <div className="space-y-2 rounded-xl border border-black/10 p-3 dark:border-white/10">
              <span className="block font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                UTM Campaign Tags
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(
                  [
                    { key: "source", label: "utm_source" },
                    { key: "medium", label: "utm_medium" },
                    { key: "campaign", label: "utm_campaign" },
                    { key: "term", label: "utm_term" },
                    { key: "content", label: "utm_content" },
                  ] as const
                ).map((field) => (
                  <label key={field.key} className="space-y-1">
                    <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                      {field.label}
                    </span>
                    <input
                      type="text"
                      value={utm[field.key]}
                      onChange={(e) =>
                        setUtm((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="h-7 w-full rounded-md border border-black/10 bg-transparent px-2 font-mono text-xs text-neutral-950 dark:border-white/10 dark:text-white"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        )
      }
      renderOutput={() =>
        tab === "parser" && parsed.ok && urlInput.trim() ? (
          <div className="space-y-4">
            <div className="divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10 dark:divide-white/[0.06] dark:border-white/10">
              {parserParts.map((part) => (
                <div
                  key={part.label}
                  className="flex items-center justify-between gap-3 px-3.5 py-2"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase text-neutral-500 dark:text-neutral-400">
                      {part.label}
                    </div>
                    <div className="mt-0.5 break-all font-mono text-xs text-neutral-950 dark:text-white">
                      {part.value}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyPart(part.label, part.value)}
                    aria-label={`Copy ${part.label}`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-black/10 text-neutral-500 hover:border-black/25 hover:text-neutral-950 dark:border-white/10 dark:hover:text-white"
                  >
                    {copiedPart === part.label ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>

            {parsed.queryParams.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
                <div className="border-b border-black/10 bg-neutral-50 px-3 py-2 font-mono text-[11px] font-medium uppercase text-neutral-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400">
                  Decoded Query Parameters ({parsed.queryParams.length})
                </div>
                <table className="w-full text-left font-mono text-xs">
                  <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
                    {parsed.queryParams.map((qp, idx) => (
                      <tr key={`${qp.key}-${idx}`}>
                        <td className="px-3 py-2 font-semibold text-neutral-950 dark:text-white">
                          {qp.key}
                        </td>
                        <td className="break-all px-3 py-2 text-neutral-600 dark:text-neutral-300">
                          {qp.value || "(empty)"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : tab === "builder" ? (
          <div className="space-y-3">
            {built.isRelativeWarning && (
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                Relative base URL detected; generated a relative URL + query string.
              </p>
            )}
            <div className="rounded-xl border border-black/10 p-3.5 dark:border-white/10">
              <div className="font-mono text-[11px] uppercase text-neutral-500 dark:text-neutral-400">
                Built Full URL
              </div>
              <pre className="mt-1.5 whitespace-pre-wrap break-all font-mono text-xs text-neutral-950 dark:text-white">
                {built.fullUrl || "(empty)"}
              </pre>
            </div>
            <div className="rounded-xl border border-black/10 p-3.5 dark:border-white/10">
              <div className="font-mono text-[11px] uppercase text-neutral-500 dark:text-neutral-400">
                Query String Only
              </div>
              <pre className="mt-1.5 whitespace-pre-wrap break-all font-mono text-xs text-neutral-700 dark:text-neutral-300">
                {built.queryString || "(empty)"}
              </pre>
            </div>
          </div>
        ) : null
      }
    />
  );
}
