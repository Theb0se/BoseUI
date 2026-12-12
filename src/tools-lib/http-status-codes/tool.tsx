"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Link2, Search, ShieldCheck, X } from "lucide-react";
import { cn, copyToClipboard } from "@/lib/utils";
import { trackToolEvent } from "@/lib/analytics";
import {
  HTTP_STATUS_CATEGORIES,
  HTTP_STATUS_CODES,
  filterHttpStatusCodes,
  type HttpStatusCategory,
} from "./logic";

export default function HttpStatusCodesTool() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<HttpStatusCategory | "All">("All");
  const [expandedCode, setExpandedCode] = useState<number | null>(404);
  const [copiedCode, setCopiedCode] = useState<number | null>(null);

  // Deep link support by URL hash (#404)
  useEffect(() => {
    const syncHash = () => {
      const match = window.location.hash.match(/^#(\d{3})$/);
      if (!match) return;
      const num = Number(match[1]);
      if (HTTP_STATUS_CODES.some((item) => item.code === num)) {
        setCategory("All");
        setQuery("");
        setExpandedCode(num);
        requestAnimationFrame(() => {
          document.getElementById(`status-row-${num}`)?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        });
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  // Support example buttons from page template
  useEffect(() => {
    const handleExample = (e: Event) => {
      const custom = e as CustomEvent<{ slug: string; example: { input: string } }>;
      if (custom.detail?.slug !== "http-status-codes") return;
      const val = custom.detail.example.input.trim();
      setCategory("All");
      setQuery(val);
      const num = Number(val);
      if (Number.isInteger(num)) setExpandedCode(num);
    };
    window.addEventListener("boseui:load-tool-example", handleExample);
    return () => window.removeEventListener("boseui:load-tool-example", handleExample);
  }, []);

  const filtered = useMemo(
    () => filterHttpStatusCodes({ query, category }),
    [query, category]
  );

  const handleToggleCode = (code: number) => {
    const next = expandedCode === code ? null : code;
    setExpandedCode(next);
    trackToolEvent("tool_used", "http-status-codes");
    if (next !== null && typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${next}`);
    }
  };

  const handleCopyDeepLink = async (e: React.MouseEvent, code: number) => {
    e.stopPropagation();
    const url = `${window.location.origin}${window.location.pathname}#${code}`;
    const ok = await copyToClipboard(url);
    if (ok) {
      trackToolEvent("copy_output", "http-status-codes");
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1400);
    }
  };

  return (
    <section
      aria-label="HTTP Status Codes reference"
      className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xs dark:border-white/10 dark:bg-[#0A0A0A]"
    >
      {/* Top Privacy & Count Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] bg-neutral-50/80 px-4 py-2 text-[11px] dark:border-white/[0.08] dark:bg-neutral-950">
        <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-neutral-900 dark:text-white" />
          <span>Runs in your browser. Nothing is uploaded.</span>
        </div>
        <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
          {filtered.length} of {HTTP_STATUS_CODES.length} IANA codes
        </span>
      </div>

      {/* Search + Category Filter Chips */}
      <div className="flex flex-col gap-3 border-b border-black/[0.08] px-4 py-3 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search code (404) or keyword (redirect)..."
            aria-label="Search HTTP status codes"
            className="h-9 w-full rounded-lg border border-black/10 bg-white pl-9 pr-8 text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter by status class"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(["All", ...HTTP_STATUS_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={cn(
                "rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors",
                category === cat
                  ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-black"
                  : "border-black/10 bg-white text-neutral-600 hover:border-black/25 hover:text-neutral-950 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-white/25 dark:hover:text-white"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Expandable List */}
      <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
            No status codes match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          filtered.map((entry) => {
            const isExpanded = expandedCode === entry.code;
            return (
              <div
                key={entry.code}
                id={`status-row-${entry.code}`}
                className="transition-colors"
              >
                <button
                  type="button"
                  onClick={() => handleToggleCode(entry.code)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-neutral-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-950 dark:hover:bg-neutral-900/50 dark:focus-visible:ring-white"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                    )}
                    <span className="w-10 shrink-0 font-mono text-sm font-semibold tabular-nums text-neutral-950 dark:text-white">
                      {entry.code}
                    </span>
                    <span className="truncate text-xs font-semibold text-neutral-900 dark:text-neutral-100 sm:text-sm">
                      {entry.name}
                    </span>
                    {entry.status && (
                      <span className="rounded border border-black/15 px-1.5 py-0.5 font-mono text-[10px] uppercase text-neutral-600 dark:border-white/15 dark:text-neutral-400">
                        {entry.status}
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden font-mono text-[11px] text-neutral-500 dark:text-neutral-400 md:inline">
                      {entry.rfc}
                    </span>
                    <span className="rounded-md border border-black/10 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-600 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-400">
                      {entry.category}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-black/[0.05] bg-neutral-50/50 px-4 py-4 dark:border-white/[0.05] dark:bg-neutral-950/60 sm:pl-11">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="max-w-3xl text-xs leading-relaxed text-neutral-800 dark:text-neutral-200 sm:text-[13px]">
                        {entry.meaning}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => handleCopyDeepLink(e, entry.code)}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-black/10 bg-white px-2 font-mono text-[11px] text-neutral-600 transition-colors hover:border-black/25 hover:text-neutral-950 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white/25 dark:hover:text-white"
                      >
                        <Link2 className="h-3 w-3" />
                        <span>{copiedCode === entry.code ? "Copied" : `#${entry.code}`}</span>
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-black/[0.08] bg-white p-3 dark:border-white/[0.08] dark:bg-[#0A0A0A]">
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                          When to use
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                          {entry.whenToUse}
                        </p>
                      </div>
                      <div className="rounded-xl border border-black/[0.08] bg-white p-3 dark:border-white/[0.08] dark:bg-[#0A0A0A]">
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                          Common mistake
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                          {entry.commonMistake}
                        </p>
                      </div>
                    </div>

                    {entry.relatedCodes.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                          Related:
                        </span>
                        {entry.relatedCodes.map((rel) => (
                          <button
                            key={rel}
                            type="button"
                            onClick={() => {
                              setCategory("All");
                              setQuery("");
                              setExpandedCode(rel);
                              window.history.replaceState(null, "", `#${rel}`);
                              requestAnimationFrame(() => {
                                document
                                  .getElementById(`status-row-${rel}`)
                                  ?.scrollIntoView({ behavior: "smooth", block: "center" });
                              });
                            }}
                            className="rounded-md border border-black/10 bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-neutral-700 transition-colors hover:border-black/25 hover:text-neutral-950 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white/25 dark:hover:text-white"
                          >
                            {rel}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
