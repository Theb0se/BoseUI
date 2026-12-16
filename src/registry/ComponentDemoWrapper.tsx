"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { AIImageSparkDemo } from "@/components/ui/AIImageSpark";
import { AnimatedGalleryDemo } from "@/components/ui/AnimatedGallery";
import { SpatialCanvasGalleryDemo } from "@/components/ui/SpatialCanvasGallery";
import { StackDeckGalleryDemo } from "@/components/ui/StackDeckGallery";
import { ComparisonLoupeGalleryDemo } from "@/components/ui/ComparisonLoupeGallery";
import { GitHubContributionGraphDemo } from "@/components/ui/GitHubContributionGraph";
import { ConversationalContactPreviewStage } from "@/components/docs/ConversationalContactDocs";
import { CursorFollowerPreviewStage } from "@/components/docs/PageCursorFollower";
import { useSpringPreview } from "@/components/docs/SpringPreviewContext";
import type { PhoneFrameVariant } from "@/components/ui/PhoneMockupCard";
import type { LaptopFrameVariant } from "@/components/ui/LaptopMockupCard";
import DaySelector from "@/components/ui/DaySelector";

function LaptopMockupCardPreviewStage({
  Component,
}: {
  Component: React.ComponentType<any>;
}) {
  const [variant, setVariant] = React.useState<LaptopFrameVariant>("gray");
  const finishes: LaptopFrameVariant[] = [
    "gray",
    "titanium",
    "midnight",
    "starlight",
    "skyBlue",
    "gold",
    "white",
    "orange",
    "purple",
    "cherry",
  ];

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-1.5 dark:border-neutral-800 dark:bg-neutral-900/70">
        {finishes.map((finish) => (
          <button
            key={finish}
            type="button"
            onClick={() => setVariant(finish)}
            aria-pressed={variant === finish}
            className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium capitalize transition-colors ${variant === finish
              ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-white"
              : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
              }`}
          >
            {finish}
          </button>
        ))}
      </div>

      <Component variant={variant} />
    </div>
  );
}

function PhoneMockupCardPreviewStage({
  Component,
}: {
  Component: React.ComponentType<any>;
}) {
  const [variant, setVariant] = React.useState<PhoneFrameVariant>("titanium");
  const [ratio, setRatio] = React.useState<number>(1);
  const [showIsland, setShowIsland] = React.useState(true);
  const finishes: PhoneFrameVariant[] = [
    "titanium",
    "obsidian",
    "white",
    "orange",
    "purple",
    "cherry",
  ];

  return (
    <div className="flex flex-col items-center gap-5 py-2">
      <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-1.5 dark:border-neutral-800 dark:bg-neutral-900/70">
        {finishes.map((finish) => (
          <button
            key={finish}
            type="button"
            onClick={() => setVariant(finish)}
            aria-pressed={variant === finish}
            className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium capitalize transition-colors ${variant === finish
              ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-white"
              : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
              }`}
          >
            {finish}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-neutral-300 dark:bg-neutral-700" />
        <button
          type="button"
          onClick={() => setRatio((r) => (r === 1 ? 0.68 : 1))}
          aria-pressed={ratio < 1}
          className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${ratio < 1
            ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-white"
            : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
            }`}
        >
          {ratio === 1 ? "Crop 0.68" : "Full 1.0"}
        </button>
        <button
          type="button"
          onClick={() => setShowIsland((v) => !v)}
          aria-pressed={showIsland}
          className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${showIsland
            ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-white"
            : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
            }`}
        >
          Island
        </button>
      </div>

      <Component
        variant={variant}
        visibleRatio={ratio}
        showDynamicIsland={showIsland}
      />
    </div>
  );
}


const DaySelectorPreview = ({
  Component,
}: {
  Component: React.ComponentType<any>;
}) => {
  const [selectedDate, setselectedDate] = useState<any>(null)

  return (
    <div>
      <DaySelector onDaySelect={(d) => {
        setselectedDate(d)
      }} />
      <p className="text-center mt-5">Selected date : {selectedDate?.toLocaleDateString()}</p>

    </div>
  )
}

export function createComponentDemo(
  slug: string,
  Component: React.ComponentType<any>
): React.ComponentType<{ className?: string }> {
  return function AutoComponentDemo({ className }: { className?: string }) {
    const springProps = useSpringPreview();
    switch (slug) {
      case "magnetic-button":
        return (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Component variant="primary" size="md" {...(springProps ?? {})}>
              <Sparkles className="h-4 w-4" />
              <span>Magnetic Primary</span>
            </Component>
            <Component variant="outline" size="md" {...(springProps ?? {})}>
              <span>Outline</span>
            </Component>
          </div>
        );

      case "split-button":
        return (
          <Component
            label="Deploy Release"
            options={[
              { value: "preview", label: "Deploy Preview" },
              { value: "staging", label: "Deploy to Staging" },
              { value: "rollback", label: "Rollback Production" },
            ]}
            className={className}
          />
        );

      case "expanding-arrow-button":
        return (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 p-6">
            <Component {...(springProps ?? {})}>Explore Components</Component>
            <Component accentClassName="bg-teal-400 text-neutral-950" {...(springProps ?? {})}>
              Get Started
            </Component>
          </div>
        );

      case "section-nav": {
        const demoSections = [
          { name: "Home", id: "demo-home" },
          { name: "About", id: "demo-about" },
          { name: "Features", id: "demo-features" },
          { name: "Pricing", id: "demo-pricing" },
          { name: "Reviews", id: "demo-reviews" },
          { name: "FAQ", id: "demo-faq" },
        ];

        return (
          <div className="relative w-full max-w-2xl space-y-6 p-4">
            <Component
              sections={demoSections}
              position="right"
              offset={96}
              updateHash={true}
            />
            <p className="text-center font-mono text-xs text-stone-500 dark:text-stone-400">
              Hover the vertical dash indicator on the right edge of your screen or scroll through the 6 sections below.
            </p>
            <div className="space-y-6">
              {demoSections.map((sec, idx) => (
                <section
                  key={sec.id}
                  id={sec.id}
                  className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-stone-200 bg-stone-50/70 p-8 text-center dark:border-stone-800 dark:bg-stone-900/50"
                >
                  <span className="font-mono text-[11px] uppercase tracking-widest text-amber-700 dark:text-amber-400">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-stone-900 dark:text-stone-100">
                    {sec.name}
                  </h3>
                  <p className="mt-1.5 max-w-sm text-xs text-stone-500 dark:text-stone-400">
                    Scroll spy tracks #{sec.id} automatically and glides the active amber indicator.
                  </p>
                </section>
              ))}
            </div>
          </div>
        );
      }

      case "loader": {
        const variants = [
          { variant: "spinner", name: "Spinner", category: "Classic", size: 30 },
          { variant: "dots", name: "Dots", category: "Classic", size: 28 },
          { variant: "bars", name: "Bars", category: "Classic", size: 28 },
          { variant: "dot-matrix", name: "Dot Matrix", category: "Matrix", size: 28 },
          { variant: "dither", name: "Dither", category: "Matrix", size: 28 },
          { variant: "morph", name: "Morph", category: "Geometric", size: 30 },
          { variant: "comet", name: "Comet", category: "Geometric", size: 30 },
          { variant: "metaballs", name: "Metaballs", category: "Physics", size: 32 },
          { variant: "helix", name: "Helix", category: "Physics", size: 28 },
          { variant: "newton", name: "Newton", category: "Physics", size: 28 },
          { variant: "percent", name: "Percent", category: "Status", size: 22 },
          { variant: "scramble", name: "Scramble", category: "Terminal", size: 24 },
          { variant: "ascii", name: "ASCII Standard", category: "CLI Glyphs", size: 22 },
          { variant: "ascii-line", name: "ASCII Line", category: "CLI Glyphs", size: 22 },
          { variant: "ascii-braille", name: "ASCII Braille", category: "CLI Glyphs", size: 22 },
          { variant: "ascii-blocks", name: "ASCII Blocks", category: "CLI Glyphs", size: 22 },
          { variant: "ascii-bounce", name: "ASCII Bounce", category: "CLI Glyphs", size: 22 },
        ];

        return (
          <div className="flex w-full max-w-4xl flex-col items-center gap-6 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 w-full border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <div>
                <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  All 17 Loader Variants
                </h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Geometric morphs, Bayer dither, physics simulations &amp; CLI agent terminal glyphs
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-teal-500/10 px-2.5 py-0.5 text-xs font-mono font-medium text-teal-600 dark:text-teal-400">
                17 types
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-3.5 w-full">
              {variants.map((item) => (
                <div
                  key={item.variant}
                  className="group relative flex flex-col items-center justify-between gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/60 p-4 transition-all duration-200 hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-xs min-h-[110px]"
                >
                  <div className="flex w-full items-center justify-between text-[10px] text-neutral-400">
                    <span className="font-mono uppercase tracking-wider truncate">
                      {item.name}
                    </span>
                    <span className="text-[9px] opacity-70">{item.category}</span>
                  </div>

                  <div className="flex h-10 w-full items-center justify-center">
                    <Component variant={item.variant} size={item.size} />
                  </div>

                  <span className="text-[10px] font-mono text-neutral-400 opacity-60 group-hover:opacity-100 transition-opacity">
                    {item.variant}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case "split-pane":
        return (
          <div className="h-80 w-full max-w-xl rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-xs">
            <Component
              direction="horizontal"
              defaultSize="38%"
              minSize={120}
              collapsible
            >
              <div className="flex h-full flex-col justify-between p-4 bg-neutral-50 dark:bg-neutral-900/60">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-teal-500" />
                    <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                      Explorer
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-neutral-500 leading-relaxed">
                    Double-click the divider or press Enter to collapse.
                  </p>
                </div>
                <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-2 text-[10px] font-mono text-neutral-400">
                  Pane A • Left
                </div>
              </div>

              <div className="flex h-full flex-col justify-between p-4 bg-white dark:bg-neutral-900">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-indigo-500" />
                    <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                      Editor Buffer
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-neutral-500 leading-relaxed">
                    Drag the divider to resize fluidly. Arrow keys also work with keyboard focus.
                  </p>
                </div>
                <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-2 text-[10px] font-mono text-neutral-400">
                  Pane B • Flex 1
                </div>
              </div>
            </Component>
          </div>
        );

      case "spotlight-card":
        return (
          <Component enableTilt className={className ?? "w-full max-w-sm"}>
            <div className="text-sm font-semibold text-black dark:text-white">
              Spotlight Card
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Move your cursor across this surface to reveal the radial glow and
              1px border mask.
            </p>
          </Component>
        );

      case "hold-to-confirm-button":
        return (
          <Component
            label="Hold to Purge Cache"
            confirmedLabel="Cache Purged"
            holdDuration={1400}
            className={className}
          />
        );

      case "toast-stack":
        return <Component position="bottom-right" className={className} />;

      case "drawer":
        return (
          <Component
            side="right"
            triggerLabel="Open Drawer"
            className={className}
          />
        );

      case "day-selector":
        return <DaySelectorPreview Component={Component} />;
      case "modal-popup":
        return <Component triggerLabel="Open Dialog" className={className} />;

      case "command-menu":
        return (
          <Component triggerLabel="Search commands..." className={className} />
        );

      case "warp-text":
        return <Component demoMode className={className} />;

      case "blur-fade-in-text":
        return (
          <Component
            text="Cinematic blur fade with kinetic spring arrival."
            by="word"
            className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white sm:text-3xl"
          />
        );

      case "chromatic-aberration-glitch-text":
        return (
          <Component
            text="CHROMATIC GLITCH"
            trigger="hover"
            className="text-3xl font-black tracking-tight text-neutral-950 dark:text-white sm:text-4xl"
          />
        );

      case "magnetic-scatter-text":
        return (
          <Component
            text="MAGNETIC SCATTER"
            radius={120}
            strength={45}
            className="text-2xl font-black tracking-wider text-neutral-900 dark:text-white sm:text-3xl"
          />
        );

      case "perspective-tilt-text":
        return (
          <Component
            text="PERSPECTIVE 3D"
            maxTilt={20}
            className="text-3xl font-black text-neutral-950 dark:text-white sm:text-4xl"
          />
        );

      case "spotlight-glow-reveal-text":
        return (
          <Component
            text="Hover cursor to illuminate the hidden text"
            radius={140}
            className="text-2xl font-bold text-neutral-900 dark:text-white sm:text-3xl"
          />
        );

      case "typewriter-cursor-effect":
        return (
          <div className="text-xl font-bold text-neutral-900 dark:text-white sm:text-2xl">
            <span>Build </span>
            <Component
              words={["fluid animations", "kinetic interfaces", "tactile experiences"]}
              className="text-blue-600 dark:text-blue-400 font-extrabold"
            />
          </div>
        );

      case "gooey-input":
        return (
          <div className="flex min-h-[160px] w-full flex-col items-center justify-center gap-4 p-8">
            <Component
              placeholder="Search primitives..."
              className={className}
            />
            <span className="text-xs text-neutral-400 font-mono">
              Click to trigger liquid gooey separation
            </span>
          </div>
        );

      case "animated-theme-toggler":
        return (
          <div className="flex flex-col items-center justify-center gap-4 py-8">
            <Component variant="liquid-blob" glow size="lg" />
            <span className="text-xs font-mono text-neutral-400">
              Click to trigger liquid View Transition reveal
            </span>
          </div>
        );

      case "text-mask-grid":
        return (
          <div className="flex flex-col items-center justify-center w-full py-12 px-4 text-center">
            <Component
              text="BOSE"
              fontWeight={900}
              squareSize={4}
              gridGap={5}
              flickerChance={0.4}
              maxOpacity={0.6}
              className="w-full max-w-3xl"
            />
            <span className="mt-3 text-xs font-mono text-neutral-400">
              Hover to trigger spring scale • Grid renders inside letterforms
            </span>
          </div>
        );

      case "flickering-grid":
        return (
          <div className="relative h-64 w-full max-w-lg overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
            <Component
              squareSize={4}
              gridGap={6}
              flickerChance={0.3}
              maxOpacity={0.4}
              className="absolute inset-0 h-full w-full"
            />
          </div>
        );

      case "grid-card":
        return (
          <div className="w-full max-w-sm py-4">
            <Component
              icon={<Sparkles className="h-5 w-5 text-blue-500" />}
              title="Adaptive Edge Compute"
              description="Sub-millisecond compute primitives with dynamic canvas flickering and spring hover feedback."
              href="#"
            />
          </div>
        );

      case "cta-banner":
        return (
          <div className="w-full max-w-3xl px-4 py-4">
            <Component
              heading="Ship beautiful interfaces faster"
              subheading="Join 12,000+ engineers building with BoseUI every week."
              placeholder="you@company.com"
              buttonLabel="Join the waitlist"
              accentColor="#6366f1"
            />
          </div>
        );

      case "pricing-banner":
        return (
          <div className="w-full bg-neutral-950 rounded-2xl py-8 px-2">
            <Component
              heading="Simple, transparent pricing"
              subheading="Scale from zero to millions."
              plans={[
                {
                  name: "Starter",
                  description: "For individuals.",
                  monthlyPrice: 0,
                  yearlyPrice: 0,
                  ctaLabel: "Start free",
                  features: [
                    { text: "5 components", included: true },
                    { text: "Community support", included: true },
                    { text: "Private projects", included: false },
                  ],
                },
                {
                  name: "Pro",
                  description: "For teams.",
                  monthlyPrice: 29,
                  yearlyPrice: 23,
                  ctaLabel: "Start trial",
                  features: [
                    { text: "Unlimited components", included: true },
                    { text: "Priority support", included: true },
                    { text: "Private projects", included: true },
                  ],
                },
                {
                  name: "Enterprise",
                  description: "For large teams.",
                  monthlyPrice: 99,
                  yearlyPrice: 79,
                  ctaLabel: "Contact sales",
                  features: [
                    { text: "Unlimited components", included: true },
                    { text: "Priority support", included: true },
                    { text: "Dedicated Slack", included: true },
                  ],
                },
              ]}
              accentColor="#6366f1"
            />
          </div>
        );

      case "text-hover-lens":
        return (
          <div className="flex flex-col items-center justify-center gap-6 py-12 px-4 text-center">
            <h2 className="text-4xl sm:text-6xl font-black tracking-tight">
              <Component
                text="HOVER TO REVEAL"
                lensColor="#0d9488"
                lensTextColor="#ffffff"
                lensSize={130}
                magnify={1.12}
                className={className}
              />
            </h2>
            <span className="text-xs font-mono text-neutral-400">
              Move cursor across typography • Snappy spring lens follows pointer
            </span>
          </div>
        );

      case "announcement-banner":
        return (
          <div className="flex flex-col gap-6 w-full max-w-4xl py-6 px-2">
            <Component
              variant="accent"
              rotateInterval={3500}
              storageKey="docs-preview-banner"
              messages={[
                {
                  id: "ann-1",
                  badge: "New",
                  text: "Text Hover Lens follows your cursor with spring physics.",
                  href: "/components/text-hover-lens",
                  linkLabel: "Try it",
                },
                {
                  id: "ann-2",
                  badge: "Release",
                  text: "BoseUI v2.1: 105+ kinetic primitives for React 18 & Next.js 14.",
                  href: "/components",
                  linkLabel: "Browse catalog",
                },
              ]}
              className={className}
            />
          </div>
        );

      case "navbar":
        return (
          <div className="relative w-full min-h-[160px] flex items-center justify-center p-4 overflow-visible">
            <Component
              variant="floating"
              position="static"
              hideOnScroll={false}
              className="w-full max-w-4xl"
            />
          </div>
        );

      case "sidebar":
        return (
          <div className="w-full max-w-2xl h-[900px] overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-50/50 dark:border-neutral-800 dark:bg-neutral-900/20 flex shadow-sm ">
            <Component className="h-full border-r border-neutral-200/80 dark:border-neutral-800/80" />
            <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-200/70 dark:border-neutral-800/70">
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-white">Workspace Overview</h4>
                  <p className="text-[11px] text-neutral-500">Live production metrics</p>
                </div>
                <div className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Healthy
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-neutral-200/70 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900">
                  <span className="text-[10px] text-neutral-400 font-mono">Monthly Active</span>
                  <div className="text-lg font-bold text-neutral-900 dark:text-white mt-1">48.2k</div>
                </div>
                <div className="rounded-xl border border-neutral-200/70 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900">
                  <span className="text-[10px] text-neutral-400 font-mono">Avg Latency</span>
                  <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">12ms</div>
                </div>
              </div>
              <div className="rounded-xl border border-dashed border-neutral-200/80 p-4 text-center text-xs text-neutral-400 dark:border-neutral-800">
                Toggle the chevron in the sidebar header to test spring collapse (260px ↔ 72px) and popout tooltips.
              </div>
            </div>
          </div>
        );

      case "footer":
        return (
          <div className="w-full overflow-hidden rounded-2xl border border-neutral-200/80 dark:border-neutral-800">
            <Component className="w-full" />
          </div>
        );

      case "pagination":
        return (
          <div className="flex flex-col items-center justify-center p-8">
            <Component
              totalPages={12}
              defaultPage={4}
              showEdgeControls={true}
              showQuickJumper={true}
            />
          </div>
        );

      case "mega-menu":
        return (
          <div className="flex min-h-[440px] items-start justify-center p-6">
            <Component triggerLabel="Explore BoseUI" />
          </div>
        );

      case "moving-text-border":
        return (
          <div className="flex w-full items-center justify-center p-6">
            <Component
              text="AVAILABLE FOR WORK • OPEN FOR CONTRACTS • CRAFTING EXPERIENCES • "
              duration={14}
              textColor="#3f3f3f"
              className="w-full max-w-sm"
            >
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500 mb-3 font-mono font-bold text-sm">
                  RB
                </div>
                <h4 className="text-base font-bold text-neutral-900 dark:text-white">
                  Rishabh Bose
                </h4>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  UI Engineer and Frontend Developer
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Available Now
                </div>
              </div>
            </Component>
          </div>
        );

      case "link-preview":
        return (
          <div className="flex min-h-[260px] w-full items-center justify-center p-8 text-center">
            <p className="max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              Explore modern frontend tools like{" "}
              <Component
                name="Vercel"
                url="https://vercel.com"
                side="top"
              />
              ,{" "}
              <Component
                name="Tailwind CSS"
                url="https://tailwindcss.com"
                side="top"
              />{" "}
              and{" "}
              <Component
                name="GitHub"
                url="https://github.com"
                side="bottom"
              />{" "}
              to ship faster interfaces.
            </p>
          </div>
        );

      case "ai-image-spark":
        return <AIImageSparkDemo className={className} />;

      case "animated-gallery":
        return <AnimatedGalleryDemo className={className} />;

      case "spatial-canvas-gallery":
        return <SpatialCanvasGalleryDemo className={className} />;

      case "stack-deck-gallery":
        return <StackDeckGalleryDemo className={className} />;

      case "comparison-loupe-gallery":
        return <ComparisonLoupeGalleryDemo className={className} />;

      case "git-hub-contribution-graph":
        return <GitHubContributionGraphDemo className={className} />;

      case "conversational-contact":
        return <ConversationalContactPreviewStage className={className} />;

      case "cursor-follower":
        return <CursorFollowerPreviewStage className={className} />;

      case "date-field-input":
        return (
          <div className="flex min-h-[390px] w-full items-start justify-center pt-4">
            <Component className={className} {...(springProps ?? {})} />
          </div>
        );

      case "phone-mockup-card":
        return <PhoneMockupCardPreviewStage Component={Component} />;

      case "laptop-mockup-card":
        return <LaptopMockupCardPreviewStage Component={Component} />;

      default:
        return <Component className={className} {...(springProps ?? {})} />;
    }
  };
}
