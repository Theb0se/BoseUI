"use client";

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { Command, Sparkles, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

const laptopFrameVariants = {
  gray: {
    border: "border-neutral-300 dark:border-neutral-700",
    base: "bg-gradient-to-b from-neutral-300 to-neutral-400",
    notch: "bg-neutral-500",
  },
  titanium: {
    border: "border-[#7a7671]",
    base: "bg-gradient-to-b from-[#96918b] to-[#6a6560]",
    notch: "bg-[#5c5854]",
  },
  white: {
    border: "border-neutral-200 dark:border-neutral-300",
    base: "bg-gradient-to-b from-neutral-100 to-neutral-300",
    notch: "bg-neutral-400",
  },
  purple: {
    border: "border-[#5a515f]",
    base: "bg-gradient-to-b from-[#665c6c] to-[#403948]",
    notch: "bg-[#332d3a]",
  },
  orange: {
    border: "border-[#c97f52]",
    base: "bg-gradient-to-b from-[#df976e] to-[#c26f45]",
    notch: "bg-[#a85e39]",
  },
  cherry: {
    border: "border-[#c48a98]",
    base: "bg-gradient-to-b from-[#dfaeb9] to-[#c48a98]",
    notch: "bg-[#b57987]",
  },
  midnight: {
    border: "border-[#26262c]",
    base: "bg-gradient-to-b from-[#393942] to-[#1c1c22]",
    notch: "bg-[#131318]",
  },
  starlight: {
    border: "border-[#d8cdb8]",
    base: "bg-gradient-to-b from-[#f0e6d4] to-[#dcd0b8]",
    notch: "bg-[#c9bc9e]",
  },
  skyBlue: {
    border: "border-[#a9c4d8]",
    base: "bg-gradient-to-b from-[#c3dbe8] to-[#9fc0d4]",
    notch: "bg-[#87abc2]",
  },
  gold: {
    border: "border-[#c9a13b]",
    base: "bg-gradient-to-b from-[#e8c563] to-[#d4a93f]",
    notch: "bg-[#b8902e]",
  },
} as const;

export type LaptopFrameVariant = keyof typeof laptopFrameVariants;

export type LaptopMockupCardProps = Readonly<
  ComponentPropsWithoutRef<"div"> & {
    /** Machined aluminum chassis finish. Default: "gray" */
    variant?: LaptopFrameVariant;
    /** Show or hide the centered webcam notch inside the display bezel. Default: true */
    showNotch?: boolean;
    /** Subtle laminated glass corner reflection across the display. Default: true */
    glare?: boolean;
    /** Custom desktop UI or artwork inside the laptop screen */
    children?: ReactNode;
  }
>;

function DefaultLaptopScreen() {
  const [liveMode, setLiveMode] = useState<"Preview" | "CLI">("Preview");

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#090B0E] p-3 text-neutral-100 md:p-4">
      {/* Top Studio Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-rose-500/80" />
          <span className="h-2 w-2 rounded-full bg-amber-400/80" />
          <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
        </div>

        <div className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] p-0.5 font-mono text-[9px]">
          {(["Preview", "CLI"] as const).map((tab) => {
            const active = liveMode === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setLiveMode(tab)}
                aria-pressed={active}
                className={cn(
                  "rounded px-1.5 py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400",
                  active
                    ? "bg-white text-neutral-950 font-semibold"
                    : "text-neutral-400 hover:text-white"
                )}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Canvas Stage */}
      <div className="my-auto grid grid-cols-12 gap-2.5 py-2">
        <div className="col-span-7 rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-neutral-400">
            <Sparkles className="h-3 w-3 text-amber-400" aria-hidden="true" />
            <span>{liveMode === "Preview" ? "Stage Active" : "Registry CLI"}</span>
          </div>
          <p className="mt-1.5 text-xs font-semibold tracking-tight text-white md:text-sm">
            {liveMode === "Preview"
              ? "BoseUI Studio"
              : "npx shadcn@latest add"}
          </p>
          <p className="mt-0.5 truncate font-mono text-[9px] text-neutral-400 md:text-[10px]">
            {liveMode === "Preview"
              ? "Kinetic components · React 18"
              : "https://boseui.site/r/laptop-mockup-card.json"}
          </p>
        </div>

        <div className="col-span-5 flex flex-col justify-between rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
          <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400">
            <span>FPS</span>
            <span className="text-emerald-400">60.0</span>
          </div>
          <div className="space-y-1">
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-4/5 rounded-full bg-emerald-400" />
            </div>
            <div className="flex items-center gap-1 font-mono text-[8px] text-neutral-400">
              <Terminal className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Zero Lock-In</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Quick Shortcut */}
      <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[9px] text-neutral-500">
        <span className="inline-flex items-center gap-1 text-neutral-400">
          <Command className="h-2.5 w-2.5" aria-hidden="true" />
          <span>K Search catalog</span>
        </span>
        <span className="text-emerald-400/90">Ready</span>
      </div>
    </div>
  );
}

// Precision laptop hardware frame (280/384px lid + machined lip notch deck).
export const LaptopMockupCard = forwardRef<HTMLDivElement, LaptopMockupCardProps>(
  (
    {
      className,
      children,
      variant = "gray",
      showNotch = true,
      glare = true,
      ...props
    },
    ref
  ) => {
    const frame = laptopFrameVariants[variant] ?? laptopFrameVariants.gray;

    return (
      <div
        ref={ref}
        data-slot="laptop-mockup-card"
        data-variant={variant}
        className={cn("flex flex-col items-center font-sans", className)}
        {...props}
      >
        {/* Display Lid */}
        <div
          className={cn(
            "w-[280px] overflow-hidden rounded-t-xl border-2 border-b-0 shadow-[0_24px_50px_-16px_rgba(0,0,0,0.28)] dark:shadow-[0_28px_60px_-14px_rgba(0,0,0,0.8)] md:w-[384px]",
            frame.border
          )}
        >
          <div className="bg-[#0C0D10] p-1.5 pb-0">
            <div className="relative h-[184px] overflow-hidden rounded-t-sm bg-neutral-950 md:h-[252px]">
              {/* Centered Camera Notch */}
              {showNotch ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-0 z-20 flex h-2.5 w-12 -translate-x-1/2 items-center justify-center rounded-b-md bg-[#0C0D10] md:h-3 md:w-14"
                >
                  <span className="h-1 w-1 rounded-full bg-[#4a74b8]/60 ring-1 ring-white/10" />
                </div>
              ) : null}

              {/* Optical Glass Reflection */}
              {glare ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.1]"
                />
              ) : null}

              <div className="relative h-full w-full overflow-hidden rounded-t-sm">
                {children ?? <DefaultLaptopScreen />}
              </div>
            </div>
          </div>
        </div>

        {/* Machined Base Deck & Finger Scoop */}
        <div
          className={cn(
            "relative h-2.5 w-[315px] rounded-b-xl ring-1 ring-inset ring-white/25 shadow-md dark:ring-white/15 md:h-3 md:w-[432px]",
            frame.base
          )}
        >
          {/* Hinge Crease Highlight */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-black/20"
          />
          <div
            className={cn(
              "absolute left-1/2 top-0 h-1 w-14 -translate-x-1/2 rounded-b-md md:w-16",
              frame.notch
            )}
            aria-hidden="true"
          />
        </div>
      </div>
    );
  }
);

LaptopMockupCard.displayName = "LaptopMockupCard";

export default LaptopMockupCard;
