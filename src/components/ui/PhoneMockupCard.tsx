"use client";

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Radio, ShieldCheck, Volume2, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";

const phoneFrameVariants = {
  titanium: {
    frame: "bg-gradient-to-b from-[#a7a29c] via-[#928d87] to-[#7c7771]",
    button: "bg-[#88837e]",
  },
  obsidian: {
    frame: "bg-gradient-to-b from-[#34363c] via-[#22242a] to-[#17181d]",
    button: "bg-[#2c2e34]",
  },
  white: {
    frame: "bg-gradient-to-b from-[#ececf0] via-[#dedee4] to-[#cfcfd6]",
    button: "bg-[#d4d4dc]",
  },
  orange: {
    frame: "bg-gradient-to-b from-[#df9168] via-[#cf7d52] to-[#ba683f]",
    button: "bg-[#c6744a]",
  },
  purple: {
    frame: "bg-gradient-to-b from-[#5a5066] via-[#484052] to-[#393242]",
    button: "bg-[#423b4c]",
  },
  cherry: {
    frame: "bg-gradient-to-b from-[#dfa7b4] via-[#cf94a3] to-[#bc7e8e]",
    button: "bg-[#c78d9c]",
  },
} as const;

export type PhoneFrameVariant = keyof typeof phoneFrameVariants;

const PHONE_ASPECT = 70.6 / 146.6;

export type PhoneMockupCardProps = Readonly<
  ComponentPropsWithoutRef<"div"> & {
    /** Anodized chassis finish preset. Default: "titanium" */
    variant?: PhoneFrameVariant;
    /** Fraction of the frame height to show (0–1). Default 1 = full phone. Crops from the top. */
    visibleRatio?: number;
    /** Show or hide the Dynamic Island and front camera optical lens. */
    showDynamicIsland?: boolean;
    /** Allow clicking the Dynamic Island pill to expand a live activity readout. */
    interactiveIsland?: boolean;
    /** Subtle laminated glass reflection overlay across the screen edge. */
    glare?: boolean;
  }
>;

const buttonClass = (color: string) =>
  cn("absolute w-[2.5px] rounded-l-sm shadow-2xs", color);

function PhoneSideButtons({
  frame,
}: Readonly<{
  frame: (typeof phoneFrameVariants)[PhoneFrameVariant];
}>) {
  return (
    <>
      {/* Action / Mute switch */}
      <div
        className={cn(
          buttonClass(frame.button),
          "top-[15.5%] -left-[2.5px] h-[3.2%]"
        )}
        aria-hidden="true"
      />
      {/* Volume up */}
      <div
        className={cn(
          buttonClass(frame.button),
          "top-[21%] -left-[2.5px] h-[7.2%]"
        )}
        aria-hidden="true"
      />
      {/* Volume down */}
      <div
        className={cn(
          buttonClass(frame.button),
          "top-[30.5%] -left-[2.5px] h-[7.2%]"
        )}
        aria-hidden="true"
      />
      {/* Power button */}
      <div
        className={cn(
          buttonClass(frame.button),
          "top-[23%] -right-[2.5px] h-[11.5%] rounded-l-none rounded-r-sm"
        )}
        aria-hidden="true"
      />
    </>
  );
}

function DefaultPhoneScreen() {
  const [focusActive, setFocusActive] = useState(true);

  return (
    <div className="flex h-full w-full flex-col justify-between bg-neutral-50 px-4 pb-5 pt-11 text-neutral-950 dark:bg-[#090A0D] dark:text-neutral-50">
      {/* Status row */}
      <div className="flex items-center justify-between px-0.5 font-mono text-[10px] font-semibold tracking-tight text-neutral-700 dark:text-neutral-300">
        <span className="tabular-nums">9:41</span>
        <div className="flex items-center gap-1.5">
          <Wifi className="h-3 w-3" aria-hidden="true" />
          <span className="inline-flex h-2.5 w-4 items-center rounded-[3px] border border-current p-[1px]">
            <span className="h-full w-2.5 rounded-[1px] bg-emerald-500" />
          </span>
        </div>
      </div>

      {/* Center Telemetry Card */}
      <div className="space-y-2.5">
        <div className="rounded-xl border border-neutral-200/90 bg-white p-3 shadow-2xs dark:border-neutral-800 dark:bg-[#111318]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
              Studio Node
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[9px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Online
            </span>
          </div>
          <p className="mt-1.5 text-sm font-semibold tracking-tight">
            BoseUI Kit v2
          </p>
          <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
            Zero lock-in kinetic UI primitives ready for mobile views.
          </p>
        </div>

        {/* Interactive Quick Tiles */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setFocusActive((v) => !v)}
            aria-pressed={focusActive}
            className={cn(
              "flex flex-col items-start rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
              focusActive
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-200 dark:bg-white dark:text-neutral-950"
                : "border-neutral-200/90 bg-white text-neutral-800 dark:border-neutral-800 dark:bg-[#111318] dark:text-neutral-200"
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="mt-2 text-[11px] font-semibold">Focus</span>
            <span className="font-mono text-[9px] opacity-70">
              {focusActive ? "Active" : "Paused"}
            </span>
          </button>

          <div className="flex flex-col items-start rounded-xl border border-neutral-200/90 bg-white p-2.5 dark:border-neutral-800 dark:bg-[#111318]">
            <Volume2 className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span className="mt-2 text-[11px] font-semibold">Haptics</span>
            <span className="font-mono text-[9px] text-neutral-500 dark:text-neutral-400">
              Spring 380
            </span>
          </div>
        </div>
      </div>

      {/* Bottom dock pill */}
      <div className="rounded-xl border border-neutral-200/90 bg-white/90 px-3 py-2 backdrop-blur-sm dark:border-neutral-800 dark:bg-[#111318]/90">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium">
            <Radio className="h-3 w-3 text-rose-500" aria-hidden="true" />
            Ready
          </span>
          <span className="font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
            60 FPS
          </span>
        </div>
      </div>
    </div>
  );
}

function PhoneScreen({
  children,
  showDynamicIsland,
  interactiveIsland,
  glare,
}: Readonly<{
  children: ReactNode;
  showDynamicIsland: boolean;
  interactiveIsland: boolean;
  glare: boolean;
}>) {
  const shouldReduceMotion = useReducedMotion();
  const [islandExpanded, setIslandExpanded] = useState(false);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[2.45rem] bg-[#08090B]">
      {/* Recessed speaker slit along top bezel */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[2px] z-20 h-[2px] w-9 -translate-x-1/2 rounded-full bg-neutral-800/90"
      />

      {/* Screen — uniform ~3.5px bezel on all sides */}
      <div className="absolute inset-[3.5px] overflow-hidden rounded-[2.25rem] bg-white dark:bg-[#090A0D]">
        <div className="relative h-full w-full overflow-y-auto overflow-x-hidden">
          {children ?? <DefaultPhoneScreen />}
        </div>

        {/* Optical laminated glass glare */}
        {glare ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.14] dark:to-white/[0.06]"
          />
        ) : null}

        {showDynamicIsland ? (
          <motion.button
            type="button"
            disabled={!interactiveIsland}
            aria-label={
              interactiveIsland
                ? islandExpanded
                  ? "Collapse Dynamic Island"
                  : "Expand Dynamic Island"
                : undefined
            }
            aria-expanded={interactiveIsland ? islandExpanded : undefined}
            onClick={() => {
              if (interactiveIsland) setIslandExpanded((prev) => !prev);
            }}
            animate={{
              width: islandExpanded ? 148 : 68,
              height: islandExpanded ? 32 : 20,
            }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 28 }
            }
            className={cn(
              "absolute left-1/2 top-[9px] z-20 flex -translate-x-1/2 items-center justify-between overflow-hidden rounded-full bg-black px-2 text-white shadow-sm ring-1 ring-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
              interactiveIsland ? "cursor-pointer" : "pointer-events-none cursor-default"
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {islandExpanded ? (
                <motion.span
                  key="expanded"
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
                  className="flex w-full items-center justify-between gap-2 px-1"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold tracking-tight text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    LIVE
                  </span>
                  <span className="truncate font-mono text-[9px] text-neutral-300">
                    BoseUI Preview
                  </span>
                </motion.span>
              ) : (
                <motion.span
                  key="compact"
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.12 }}
                  className="ml-auto flex items-center"
                >
                  <span
                    className="flex h-[9px] w-[9px] items-center justify-center rounded-full bg-[#151821] ring-1 ring-white/10"
                    aria-hidden="true"
                  >
                    <span className="h-[4px] w-[4px] rounded-full bg-[#5c86d6]/70" />
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ) : null}

        {/* Home indicator */}
        <div
          className="pointer-events-none absolute bottom-[5.5px] left-1/2 z-20 h-[3px] w-[32%] -translate-x-1/2 rounded-full bg-neutral-950/20 dark:bg-white/25"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

// iPhone hardware proportions (70.6 x 146.6 mm) with anodized bezel & interactive Dynamic Island.
export const PhoneMockupCard = forwardRef<HTMLDivElement, PhoneMockupCardProps>(
  (
    {
      className,
      children,
      variant = "titanium",
      visibleRatio = 1,
      showDynamicIsland = true,
      interactiveIsland = true,
      glare = true,
      style,
      ...props
    },
    ref
  ) => {
    const frame = phoneFrameVariants[variant] ?? phoneFrameVariants.titanium;
    const ratio = Math.min(1, Math.max(0.25, visibleRatio));
    const isCropped = ratio < 1;

    const phoneFrameClassName = cn(
      "relative w-[256px] rounded-[2.6rem] p-[2.5px] ring-1 ring-inset ring-white/35 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.28)] dark:ring-white/20 dark:shadow-[0_28px_60px_-14px_rgba(0,0,0,0.85)]",
      frame.frame
    );

    const fullPhoneFrameClassName = cn(
      phoneFrameClassName,
      "aspect-[70.6/146.6]"
    );

    if (!isCropped) {
      return (
        <div
          ref={ref}
          data-slot="phone-mockup-card"
          data-variant={variant}
          className={cn(fullPhoneFrameClassName, className)}
          style={style}
          {...props}
        >
          <PhoneSideButtons frame={frame} />
          <PhoneScreen
            showDynamicIsland={showDynamicIsland}
            interactiveIsland={interactiveIsland}
            glare={glare}
          >
            {children}
          </PhoneScreen>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        data-slot="phone-mockup-card"
        data-variant={variant}
        data-visible-ratio={ratio}
        className={cn("relative w-[261px] overflow-hidden", className)}
        style={{
          aspectRatio: PHONE_ASPECT / ratio,
          ...style,
        }}
        {...props}
      >
        {/* Frame + screen — clipped cleanly at visibleRatio */}
        <div className="absolute inset-0 left-[2.5px] right-[2.5px] overflow-hidden">
          <div
            className={cn(phoneFrameClassName, "w-full shrink-0")}
            style={{ height: `${100 / ratio}%` }}
          >
            <PhoneScreen
              showDynamicIsland={showDynamicIsland}
              interactiveIsland={interactiveIsland}
              glare={glare}
            >
              {children}
            </PhoneScreen>
          </div>
        </div>

        {/* Side hardware buttons outside clip boundary */}
        <div
          className="pointer-events-none absolute left-[2.5px] top-0 z-10 w-[256px] shrink-0"
          style={{ height: `${100 / ratio}%` }}
        >
          <PhoneSideButtons frame={frame} />
        </div>
      </div>
    );
  }
);

PhoneMockupCard.displayName = "PhoneMockupCard";

export default PhoneMockupCard;
