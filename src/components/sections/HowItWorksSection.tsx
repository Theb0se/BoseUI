"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy } from "lucide-react";
import { copyToClipboard } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";

type PackageManager = "npm" | "pnpm" | "bun";

const CLI_COMMANDS: Record<PackageManager, string> = {
  npm: `npx shadcn@latest add ${SITE_CONFIG.url}/r/magnetic-button.json`,
  pnpm: `pnpm dlx shadcn@latest add ${SITE_CONFIG.url}/r/magnetic-button.json`,
  bun: `bunx --bun shadcn@latest add ${SITE_CONFIG.url}/r/magnetic-button.json`,
};

const USAGE_SNIPPET = `import { MagneticButton } from "@/components/ui/magnetic-button";

export function DeployAction() {
  return <MagneticButton strength={0.35}>Deploy preview</MagneticButton>;
}`;

const SPECS = [
  { label: "Framework", value: "React 18+ and Next.js 14+ App Router" },
  { label: "Motion", value: "Framer Motion springs and layout animations" },
  { label: "Styling", value: "Tailwind CSS utility classes, no extra CSS runtime" },
  { label: "Types", value: "Strict TypeScript props included in each file" },
  { label: "Reduced motion", value: "Respects prefers-reduced-motion via useReducedMotion()" },
  { label: "Hooks", value: `${HOOKS_REGISTRY.length} standalone hooks with zero extra dependencies` },
  { label: "License", value: "MIT — free for personal and commercial codebases" },
] as const;

export function HowItWorksSection() {
  const [pm, setPm] = useState<PackageManager>("npm");
  const [copied, setCopied] = useState(false);

  const command = CLI_COMMANDS[pm];

  const handleCopy = async () => {
    const success = await copyToClipboard(command);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section aria-labelledby="install-heading">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200/80 pb-4 dark:border-neutral-800/80">
        <div>
          <h2
            id="install-heading"
            className="font-sans text-xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-2xl"
          >
            How to install
          </h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Pull any component into your repo with the shadcn CLI, then edit it like your own code.
          </p>
        </div>

        <Link
          href="/docs"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors hover:text-rose-600 dark:text-neutral-100 dark:hover:text-rose-400"
        >
          <span>Read the docs</span>
          <ArrowRight
            size={14}
            strokeWidth={2}
            absoluteStrokeWidth
            className="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"
          />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Left: Real copyable CLI command & resulting import */}
        <div className="space-y-4 lg:col-span-6">
          <div className="surface-elevated overflow-hidden rounded-xl bg-white dark:bg-[#0c0c0e]">
            <div className="flex items-center justify-between gap-2 border-b border-neutral-100 bg-neutral-50/80 px-3.5 py-2 dark:border-neutral-800/80 dark:bg-neutral-900/50">
              <div
                role="tablist"
                aria-label="Package manager"
                className="flex items-center gap-1"
              >
                {(["npm", "pnpm", "bun"] as const).map((manager) => {
                  const active = pm === manager;
                  return (
                    <button
                      key={manager}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setPm(manager)}
                      className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                        active
                          ? "bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white"
                          : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
                      }`}
                    >
                      {manager}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy install command"
                className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] text-neutral-700 transition-colors hover:border-neutral-300 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto px-4 py-3.5 font-mono text-xs leading-relaxed text-neutral-900 dark:text-neutral-100">
              <code>{command}</code>
            </div>
          </div>

          <div className="surface-elevated overflow-hidden rounded-xl bg-neutral-50/60 dark:bg-[#0c0c0e]">
            <div className="border-b border-neutral-200/70 px-4 py-2 font-mono text-[11px] text-neutral-500 dark:border-neutral-800/80 dark:text-neutral-400">
              Example usage
            </div>
            <div className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-neutral-800 dark:text-neutral-200">
              <pre>
                <code>{USAGE_SNIPPET}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Right: Technical specifications list */}
        <dl className="divide-y divide-neutral-200/70 border-t border-b border-neutral-200/70 dark:divide-neutral-800/80 dark:border-neutral-800/80 lg:col-span-6">
          {SPECS.map((item) => (
            <div
              key={item.label}
              className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-12 sm:gap-4"
            >
              <dt className="text-xs font-medium text-neutral-500 dark:text-neutral-400 sm:col-span-4">
                {item.label}
              </dt>
              <dd className="text-sm text-neutral-900 dark:text-neutral-100 sm:col-span-8">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
