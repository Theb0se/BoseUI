"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import posthog from "posthog-js";
import { ArrowRight, ArrowUpRight, Copy, Check } from "lucide-react";
import { cn, copyToClipboard, SITE_CONFIG } from "@/lib/utils";

// Only import components actually rendered in the showcase
import { AnimatedCheckbox } from "@/components/ui/AnimatedCheckbox";
import { ElasticRadioGroup } from "@/components/ui/ElasticRadioGroup";
import { AddToCartButton } from "@/components/ui/AddToCartButton";
import { DeleteWithUndoRow } from "@/components/ui/DeleteWithUndoRow";
import { LiquidProgressBar } from "@/components/ui/LiquidProgressBar";
import { AnimatedTabs } from "@/components/ui/AnimatedTabs";
import { ColorSwatchFan } from "@/components/ui/ColorSwatchFan";
import { CipherScrambleText } from "@/components/ui/CipherScrambleText";

interface ShowcasePieceProps {
  slug: string;
  title: string;
  description: string;
  hint?: string;
  className?: string;
  stageClassName?: string;
  children: React.ReactNode;
}

function ShowcasePiece({
  slug,
  title,
  description,
  hint,
  className,
  stageClassName,
  children,
}: ShowcasePieceProps) {
  const [inView, setInView] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cliCommand = `npx shadcn@latest add ${SITE_CONFIG.url}/r/${slug}.json`;

  const handleCopy = async () => {
    const ok = await copyToClipboard(cliCommand);
    if (ok) {
      posthog.capture("cli_command_copied", {
        slug,
        source: "FeaturedComponentsSection",
      });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <article
      ref={ref}
      className={cn(
        "surface-elevated surface-elevated-interactive flex flex-col overflow-hidden rounded-xl bg-white dark:bg-[#0c0c0e]",
        className
      )}
    >
      {/* Live interactive stage — full pointer events enabled */}
      <div
        className={cn(
          "relative flex min-h-[220px] flex-1 items-center justify-center border-b border-neutral-100 bg-neutral-50/70 p-6 dark:border-neutral-800/80 dark:bg-[#111114]",
          stageClassName
        )}
      >
        {inView ? (
          children
        ) : (
          <div className="h-6 w-24 animate-pulse rounded bg-neutral-200/70 dark:bg-neutral-800/70" />
        )}
      </div>

      {/* Caption & actions */}
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h3 className="text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
              <Link
                href={`/components/${slug}`}
                className="inline-flex items-center gap-1 transition-colors hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:text-rose-400"
              >
                <span>{title}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400" />
              </Link>
            </h3>
            {hint && (
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                {hint}
              </span>
            )}
          </div>
          <p className="mt-1 max-w-[54ch] text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy install command for ${title}`}
          title={cliCommand}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 font-mono text-[11px] text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white sm:self-end"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-neutral-500 dark:text-neutral-400" />
              <span>Copy CLI</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

export function FeaturedComponentsSection() {
  return (
    <section aria-labelledby="showcase-heading">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200/80 pb-4 dark:border-neutral-800/80">
        <div>
          <h2
            id="showcase-heading"
            className="font-sans text-xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-2xl"
          >
            Interactive previews
          </h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Every preview below is live. Click, drag, or hold to test the interaction before copying.
          </p>
        </div>

        <Link
          href="/components"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors hover:text-rose-600 dark:text-neutral-100 dark:hover:text-rose-400"
        >
          <span>View all components</span>
          <ArrowRight
            size={14}
            strokeWidth={2}
            absoluteStrokeWidth
            className="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"
          />
        </Link>
      </div>

      {/* Asymmetric editorial showcase highlighting real product interactions */}
      <div className="mt-8 space-y-5">
        {/* Row 1: 5 / 7 split */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <ShowcasePiece
            slug="animated-checkbox"
            title="Animated Checkbox"
            hint="Click to toggle"
            description="Self-drawing SVG checkmark powered by pathLength easing with clean focus and reduced-motion fallbacks."
            className="lg:col-span-5"
            stageClassName="min-h-[210px]"
          >
            <div className="flex flex-col gap-3.5">
              <AnimatedCheckbox defaultChecked label="Email release notes" />
              <AnimatedCheckbox label="Include TypeScript types" />
              <AnimatedCheckbox defaultChecked label="Respect reduced motion" />
            </div>
          </ShowcasePiece>

          <ShowcasePiece
            slug="liquid-progress-bar"
            title="Liquid Progress Bar"
            hint="Pick a percent"
            description="Spring-driven fill with a velocity-reactive leading edge that flattens at rest and settles into emerald at 100%."
            className="lg:col-span-7"
            stageClassName="min-h-[210px]"
          >
            <LiquidProgressBar defaultValue={62} label="Uploading build" />
          </ShowcasePiece>
        </div>

        {/* Row 2: 7 / 5 split */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <ShowcasePiece
            slug="delete-with-undo-row"
            title="Delete With Undo Row"
            hint="Click trash icon"
            description="Folds away into a high-contrast undo banner with a draining linear countdown bar before finalizing deletion."
            className="lg:col-span-7"
            stageClassName="min-h-[210px]"
          >
            <DeleteWithUndoRow title="design-tokens-v2.json" undoDurationMs={5000} />
          </ShowcasePiece>

          <ShowcasePiece
            slug="add-to-cart-button"
            title="Add to Cart Button"
            hint="Click to add"
            description="Launches an item indicator along a curved arc into the cart icon and bumps the count badge on arrival."
            className="lg:col-span-5"
            stageClassName="min-h-[210px]"
          >
            <AddToCartButton defaultCount={2} />
          </ShowcasePiece>
        </div>

        {/* Row 3: 5 / 7 split */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <ShowcasePiece
            slug="elastic-radio-group"
            title="Elastic Radio Group"
            hint="Pick an option"
            description="Selected indicator dot travels between options via layoutId with a brief vertical stretch and arrow-key navigation."
            className="lg:col-span-5"
            stageClassName="min-h-[280px]"
          >
            <ElasticRadioGroup />
          </ShowcasePiece>

          <ShowcasePiece
            slug="animated-tabs"
            title="Animated Tabs"
            hint="Switch tabs"
            description="Shared-element indicator driven by layoutId, keeping tab switches smooth without shifting surrounding content."
            className="lg:col-span-7"
            stageClassName="min-h-[280px] items-start pt-8"
          >
            <div className="w-full max-w-md">
              <AnimatedTabs />
            </div>
          </ShowcasePiece>
        </div>

        {/* Row 4: 5 / 7 split */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <ShowcasePiece
            slug="color-swatch-fan"
            title="Color Swatch Fan"
            hint="Click to expand"
            description="Compact color dot trigger that fans into a staggered swatch tray with zero layout shift and a shared selection ring."
            className="lg:col-span-5"
            stageClassName="min-h-[180px] pb-16"
          >
            <ColorSwatchFan label="Accent color" variant="row" />
          </ShowcasePiece>

          <ShowcasePiece
            slug="cipher-scramble-text"
            title="Cipher Scramble Text"
            hint="Click to replay"
            description="Deterministic character-by-character scramble that settles back into crisp monospace text, skipping straight to the result under reduced motion."
            className="lg:col-span-7"
            stageClassName="min-h-[180px] py-8"
          >
            <div className="w-full max-w-xl text-center">
              <CipherScrambleText text="OWN THE SOURCE CODE" />
            </div>
          </ShowcasePiece>
        </div>
      </div>
    </section>
  );
}

// Backwards-compatible alias
export { FeaturedComponentsSection as RecentlyAddedSection };
