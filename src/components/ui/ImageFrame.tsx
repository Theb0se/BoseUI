"use client";

import React, { useId, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type ImageFrameVariant =
  | "gallery"
  | "polaroid"
  | "browser"
  | "viewfinder"
  | "slide"
  | "floating";

export type ImageFrameAspectRatio = "4/3" | "16/9" | "1/1" | "3/4";

export interface ImageFrameProps {
  /** Image source URL. */
  src?: string;
  /** Accessible image description. */
  alt?: string;
  /** Frame design preset (6 styles). */
  variant?: ImageFrameVariant;
  /** Primary caption text displayed inside the frame. */
  caption?: string;
  /** Secondary metadata (URL, focal length, date, or frame number). */
  subtitle?: string;
  /** Aspect ratio of the inner image viewport. */
  aspectRatio?: ImageFrameAspectRatio;
  /** Show interactive 6-variant switcher above the frame. Defaults to true when rendered with no props. */
  showcase?: boolean;
  /** Tunable spring stiffness for hover and transition physics. */
  stiffness?: number;
  /** Tunable spring damping for hover and transition physics. */
  damping?: number;
  /** Additional Tailwind CSS classes for the outer wrapper. */
  className?: string;
}

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=960&q=80";

const ASPECT_CLASSES: Record<ImageFrameAspectRatio, string> = {
  "4/3": "aspect-[4/3]",
  "16/9": "aspect-video",
  "1/1": "aspect-square",
  "3/4": "aspect-[3/4]",
};

const VARIANTS: {
  id: ImageFrameVariant;
  label: string;
  caption: string;
  subtitle: string;
}[] = [
  {
    id: "gallery",
    label: "Gallery",
    caption: "Alpine Valley, Dawn",
    subtitle: "Archival Print · 01/25",
  },
  {
    id: "polaroid",
    label: "Polaroid",
    caption: "First light over the ridge",
    subtitle: "OCT 2026 · 600 FILM",
  },
  {
    id: "browser",
    label: "Browser",
    caption: "boseui.site/gallery",
    subtitle: "200 OK · 14ms",
  },
  {
    id: "viewfinder",
    label: "Viewfinder",
    caption: "AF-C · LOCKED",
    subtitle: "35mm · f/1.8 · 1/500s",
  },
  {
    id: "slide",
    label: "Film Slide",
    caption: "KODAK PORTRA 400",
    subtitle: "FRAME 04A",
  },
  {
    id: "floating",
    label: "Floating",
    caption: "Layered Depth Frame",
    subtitle: "3D Elevation",
  },
];

function SingleImageFrame({
  src = DEFAULT_IMAGE,
  alt = "Golden hour alpine valley with mist over pine forest",
  variant = "gallery",
  caption,
  subtitle,
  aspectRatio = "4/3",
  stiffness = 340,
  damping = 26,
  className,
}: Omit<ImageFrameProps, "showcase">) {
  const shouldReduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const preset = VARIANTS.find((v) => v.id === variant) ?? VARIANTS[0];
  const resolvedCaption = caption ?? preset.caption;
  const resolvedSubtitle = subtitle ?? preset.subtitle;
  const aspectClass = ASPECT_CLASSES[aspectRatio];

  const spring = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness, damping };

  // 1. GALLERY: Museum mat with corner registration marks and subtle zoom
  if (variant === "gallery") {
    return (
      <motion.figure
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={shouldReduceMotion ? undefined : { y: -3 }}
        transition={spring}
        className={cn(
          "group relative w-full max-w-md rounded-xl border border-black/10 bg-white p-3.5 shadow-xs dark:border-white/10 dark:bg-neutral-950 sm:p-5",
          className
        )}
      >
        <div className="relative border border-black/[0.08] bg-neutral-100 p-1 dark:border-white/[0.08] dark:bg-neutral-900">
          <div className={cn("relative w-full overflow-hidden", aspectClass)}>
            <motion.img
              src={src}
              alt={alt}
              animate={{ scale: hovered && !shouldReduceMotion ? 1.035 : 1 }}
              transition={spring}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
        <figcaption className="mt-3 flex items-baseline justify-between gap-2 px-0.5">
          <span className="truncate text-xs font-medium text-neutral-900 dark:text-neutral-100">
            {resolvedCaption}
          </span>
          <span className="shrink-0 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
            {resolvedSubtitle}
          </span>
        </figcaption>
      </motion.figure>
    );
  }

  // 2. POLAROID: Classic instant print that straightens & lifts on hover
  if (variant === "polaroid") {
    return (
      <motion.figure
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        initial={shouldReduceMotion ? false : { opacity: 0, rotate: -2.5, y: 10 }}
        animate={{ opacity: 1, rotate: -1.5, y: 0 }}
        whileHover={
          shouldReduceMotion ? undefined : { rotate: 0, y: -6, scale: 1.015 }
        }
        transition={spring}
        className={cn(
          "w-full max-w-sm rounded-sm border border-black/10 bg-white p-3 pb-6 shadow-md dark:border-white/15 dark:bg-neutral-900",
          className
        )}
      >
        <div
          className={cn(
            "relative w-full overflow-hidden bg-neutral-200 dark:bg-neutral-800",
            aspectClass
          )}
        >
          <motion.img
            src={src}
            alt={alt}
            animate={{ scale: hovered && !shouldReduceMotion ? 1.03 : 1 }}
            transition={spring}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(0,0,0,0.18)]"
          />
        </div>
        <figcaption className="mt-4 flex items-center justify-between gap-3 px-1">
          <span className="truncate text-sm font-medium tracking-tight text-neutral-900 dark:text-neutral-100">
            {resolvedCaption}
          </span>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            {resolvedSubtitle}
          </span>
        </figcaption>
      </motion.figure>
    );
  }

  // 3. BROWSER: Minimal monochrome window chrome with top-down reveal
  if (variant === "browser") {
    return (
      <motion.figure
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={shouldReduceMotion ? undefined : { y: -3 }}
        transition={spring}
        className={cn(
          "w-full max-w-md overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-neutral-950",
          className
        )}
      >
        <div className="flex h-9 items-center justify-between border-b border-black/[0.08] px-3.5 dark:border-white/[0.08]">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-black/20 dark:bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-black/15 dark:bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-black/10 dark:bg-white/10" />
          </div>
          <span className="truncate rounded-md bg-black/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-neutral-600 dark:bg-white/[0.06] dark:text-neutral-400">
            {resolvedCaption}
          </span>
          <span className="font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
            {resolvedSubtitle}
          </span>
        </div>
        <div className={cn("relative w-full overflow-hidden", aspectClass)}>
          <motion.img
            src={src}
            alt={alt}
            animate={{ scale: hovered && !shouldReduceMotion ? 1.03 : 1 }}
            transition={spring}
            className="h-full w-full object-cover"
          />
        </div>
      </motion.figure>
    );
  }

  // 4. VIEWFINDER: Precision camera reticle brackets that lock inward on hover
  if (variant === "viewfinder") {
    const bracketOffset = hovered && !shouldReduceMotion ? 6 : 0;
    return (
      <motion.figure
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={spring}
        className={cn(
          "relative w-full max-w-md overflow-hidden rounded-xl border border-black/10 bg-neutral-950 p-2 dark:border-white/10",
          className
        )}
      >
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-lg",
            aspectClass
          )}
        >
          <motion.img
            src={src}
            alt={alt}
            animate={{ scale: hovered && !shouldReduceMotion ? 1.04 : 1 }}
            transition={spring}
            className="h-full w-full object-cover"
          />
          {/* Corner Brackets */}
          <motion.span
            aria-hidden="true"
            animate={{ x: bracketOffset, y: bracketOffset }}
            transition={spring}
            className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-white/85"
          />
          <motion.span
            aria-hidden="true"
            animate={{ x: -bracketOffset, y: bracketOffset }}
            transition={spring}
            className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-white/85"
          />
          <motion.span
            aria-hidden="true"
            animate={{ x: bracketOffset, y: -bracketOffset }}
            transition={spring}
            className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-white/85"
          />
          <motion.span
            aria-hidden="true"
            animate={{ x: -bracketOffset, y: -bracketOffset }}
            transition={spring}
            className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-white/85"
          />
          {/* Center Focus Crosshair */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: hovered && !shouldReduceMotion ? 0.85 : 1,
              opacity: hovered ? 0.95 : 0.5,
            }}
            transition={spring}
            className="pointer-events-none absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/75"
          />
        </div>
        <figcaption className="mt-2 flex items-center justify-between px-1.5 pb-0.5 font-mono text-[10px] tracking-wider text-white/75">
          <span>{resolvedCaption}</span>
          <span className="text-white/50">{resolvedSubtitle}</span>
        </figcaption>
      </motion.figure>
    );
  }

  // 5. SLIDE: 35mm archival film mount with sprocket perforations
  if (variant === "slide") {
    return (
      <motion.figure
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={shouldReduceMotion ? undefined : { y: -4 }}
        transition={spring}
        className={cn(
          "w-full max-w-md rounded-lg border border-black/15 bg-neutral-950 px-3 py-2.5 text-white dark:border-white/15",
          className
        )}
      >
        {/* Top Sprocket Holes */}
        <div
          aria-hidden="true"
          className="mb-2 flex items-center justify-between gap-2 px-1"
        >
          {Array.from({ length: 10 }).map((_, idx) => (
            <span
              key={idx}
              className="h-2 w-3 rounded-[2px] bg-white/15"
            />
          ))}
        </div>

        <div
          className={cn(
            "relative w-full overflow-hidden rounded-sm border border-white/10",
            aspectClass
          )}
        >
          <motion.img
            src={src}
            alt={alt}
            animate={{ scale: hovered && !shouldReduceMotion ? 1.035 : 1 }}
            transition={spring}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Bottom Sprocket Holes + Film Edge Marking */}
        <div
          aria-hidden="true"
          className="mt-2 flex items-center justify-between gap-2 px-1"
        >
          {Array.from({ length: 10 }).map((_, idx) => (
            <span
              key={idx}
              className="h-2 w-3 rounded-[2px] bg-white/15"
            />
          ))}
        </div>
        <figcaption className="mt-2 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.12em] text-amber-200/75">
          <span>{resolvedCaption}</span>
          <span>{resolvedSubtitle}</span>
        </figcaption>
      </motion.figure>
    );
  }

  // 6. FLOATING: Offset layered depth frame that separates in space on hover
  return (
    <motion.figure
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
      className={cn("relative w-full max-w-md pb-2 pr-2", className)}
    >
      {/* Offset Backdrop Layer */}
      <motion.div
        aria-hidden="true"
        animate={{
          x: hovered && !shouldReduceMotion ? 6 : 0,
          y: hovered && !shouldReduceMotion ? 6 : 0,
        }}
        transition={spring}
        className="absolute inset-0 left-2 top-2 rounded-2xl border border-black/10 bg-black/[0.04] dark:border-white/10 dark:bg-white/[0.04]"
      />

      {/* Foreground Framed Image */}
      <motion.div
        animate={{
          x: hovered && !shouldReduceMotion ? -3 : 0,
          y: hovered && !shouldReduceMotion ? -3 : 0,
        }}
        transition={spring}
        className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-2 dark:border-white/15 dark:bg-neutral-950"
      >
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-xl",
            aspectClass
          )}
        >
          <motion.img
            src={src}
            alt={alt}
            animate={{ scale: hovered && !shouldReduceMotion ? 1.03 : 1 }}
            transition={spring}
            className="h-full w-full object-cover"
          />
          <figcaption className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 rounded-lg border border-white/15 bg-black/65 px-3 py-1.5 text-white backdrop-blur-md">
            <span className="truncate text-xs font-medium">{resolvedCaption}</span>
            <span className="shrink-0 font-mono text-[10px] text-white/70">
              {resolvedSubtitle}
            </span>
          </figcaption>
        </div>
      </motion.div>
    </motion.figure>
  );
}

/**
 * Animated image frame component with 6 distinct architectural and photographic
 * frame styles powered by Framer Motion springs and Tailwind CSS.
 */
export function ImageFrame({
  variant,
  src,
  showcase,
  stiffness = 340,
  damping = 26,
  ...rest
}: ImageFrameProps) {
  const isShowcase = showcase ?? (variant === undefined && src === undefined);
  const [activeVariant, setActiveVariant] = useState<ImageFrameVariant>(
    variant ?? "gallery"
  );
  const shouldReduceMotion = useReducedMotion();
  const pillId = useId();

  if (!isShowcase) {
    return (
      <SingleImageFrame
        variant={variant ?? "gallery"}
        src={src}
        stiffness={stiffness}
        damping={damping}
        {...rest}
      />
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div
        role="tablist"
        aria-label="Image frame styles"
        className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-black/10 bg-black/[0.03] p-1 dark:border-white/10 dark:bg-white/[0.04]"
      >
        {VARIANTS.map((item) => {
          const isActive = activeVariant === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveVariant(item.id)}
              className={cn(
                "relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50 dark:focus-visible:ring-white/50",
                isActive
                  ? "text-black dark:text-white"
                  : "text-black/55 hover:text-black/85 dark:text-white/55 dark:hover:text-white/85"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={shouldReduceMotion ? undefined : `frame-pill-${pillId}`}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 32 }
                  }
                  className="absolute inset-0 -z-10 rounded-lg bg-white shadow-2xs dark:bg-white/10"
                />
              )}
              {item.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeVariant}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
          className="flex w-full justify-center"
        >
          <SingleImageFrame
            variant={activeVariant}
            src={src}
            stiffness={stiffness}
            damping={damping}
            {...rest}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
