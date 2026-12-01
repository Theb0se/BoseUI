"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LinkPreviewProps {
  /** Text rendered inline as the interactive link */
  name?: string;
  /** Destination URL to link to and preview on hover */
  url?: string;
  /** Optional custom children overriding `name` */
  children?: React.ReactNode;
  /** Optional static preview image URL (bypasses automatic screenshot fetch) */
  imageSrc?: string;
  /** Preview rendering mode: "screenshot" (default) or live scaled "iframe" */
  previewMode?: "screenshot" | "iframe";
  /** Width of the preview viewport in pixels */
  width?: number;
  /** Height of the preview viewport in pixels */
  height?: number;
  /** Side of the link where the preview window opens */
  side?: "top" | "bottom";
  /** Delay in ms before opening on hover */
  openDelay?: number;
  /** Delay in ms before closing after mouse leaves */
  closeDelay?: number;
  /** Whether to show the mini browser chrome bar with domain */
  showChrome?: boolean;
  /** Anchor target attribute */
  target?: "_blank" | "_self" | "_parent" | "_top";
  /** Additional classes for the link trigger */
  className?: string;
  /** Additional classes for the floating preview window */
  popupClassName?: string;
}

function getHostname(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

function getScreenshotUrl(rawUrl: string): string {
  return `https://api.microlink.io/?url=${encodeURIComponent(
    rawUrl
  )}&screenshot=true&meta=false&embed=screenshot.url`;
}

function getFaviconUrl(hostname: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
    hostname
  )}&sz=64`;
}

export function LinkPreview({
  name = "BoseUI",
  url = "https://boseui.com",
  children,
  imageSrc,
  previewMode = "screenshot",
  width = 248,
  height = 148,
  side = "top",
  openDelay = 100,
  closeDelay = 160,
  showChrome = true,
  target = "_blank",
  className,
  popupClassName,
}: LinkPreviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Subtle horizontal cursor-follow physics
  const rawX = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.6 });

  const hostname = useMemo(() => getHostname(url), [url]);
  const resolvedPreviewSrc = useMemo(
    () => imageSrc || getScreenshotUrl(url),
    [imageSrc, url]
  );
  const faviconSrc = useMemo(() => getFaviconUrl(hostname), [hostname]);

  // Reset image states when URL or imageSrc changes
  useEffect(() => {
    setImgLoaded(false);
    setImgError(false);
  }, [resolvedPreviewSrc]);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const handleOpen = useCallback(() => {
    clearTimers();
    openTimerRef.current = setTimeout(() => {
      setIsOpen(true);
    }, openDelay);
  }, [clearTimers, openDelay]);

  const handleClose = useCallback(() => {
    clearTimers();
    closeTimerRef.current = setTimeout(() => {
      setIsOpen(false);
      rawX.set(0);
    }, closeDelay);
  }, [clearTimers, closeDelay, rawX]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (shouldReduceMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const offset = (e.clientX - center) * 0.35;
      const clamped = Math.max(-18, Math.min(18, offset));
      rawX.set(clamped);
    },
    [rawX, shouldReduceMotion]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === "Escape" && isOpen) {
        clearTimers();
        setIsOpen(false);
      }
    },
    [clearTimers, isOpen]
  );

  const displayContent = children ?? name;
  const rel = target === "_blank" ? "noopener noreferrer" : undefined;

  return (
    <span
      className="relative inline-block"
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onFocus={handleOpen}
      onBlur={handleClose}
      onKeyDown={handleKeyDown}
    >
      <a
        href={url}
        target={target}
        rel={rel}
        onMouseMove={handleMouseMove}
        className={cn(
          "group relative inline-flex items-center gap-0.5 font-medium text-neutral-900 dark:text-neutral-100",
          "underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-4",
          "transition-colors duration-200 hover:text-violet-600 dark:hover:text-violet-400",
          "hover:decoration-violet-500/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 focus-visible:rounded-sm",
          className
        )}
      >
        <span>{displayContent}</span>
      </a>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="tooltip"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: side === "top" ? 8 : -8, scale: 0.92 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: side === "top" ? 6 : -6, scale: 0.94 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.12 }
                : { type: "spring", stiffness: 360, damping: 24, mass: 0.7 }
            }
            style={{
              x: shouldReduceMotion ? 0 : smoothX,
              width: width + 12,
            }}
            className={cn(
              "absolute left-1/2 z-50 -translate-x-1/2",
              side === "top" ? "bottom-full mb-2.5" : "top-full mt-2.5",
              "rounded-xl border border-neutral-200/90 dark:border-neutral-800",
              "bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md",
              "p-1.5 shadow-2xl shadow-black/15 dark:shadow-black/50",
              popupClassName
            )}
          >
            {/* Mini browser window chrome */}
            {showChrome && (
              <div className="mb-1.5 flex items-center justify-between gap-2 px-1.5 pt-0.5">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-rose-400/80 dark:bg-rose-500/70" />
                  <span className="h-2 w-2 rounded-full bg-amber-400/80 dark:bg-amber-500/70" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400/80 dark:bg-emerald-500/70" />
                </div>

                <div className="flex min-w-0 flex-1 items-center justify-center gap-1 rounded-md bg-neutral-100 dark:bg-neutral-900 px-2 py-0.5 text-[10px] font-medium text-neutral-600 dark:text-neutral-400">
                  <Globe className="h-2.5 w-2.5 shrink-0 text-neutral-400" />
                  <span className="truncate">{hostname}</span>
                </div>

                <a
                  href={url}
                  target={target}
                  rel={rel}
                  aria-label={`Open ${name} in new tab`}
                  className="rounded p-0.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                >
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            )}

            {/* Preview Viewport */}
            <a
              href={url}
              target={target}
              rel={rel}
              tabIndex={-1}
              style={{ width, height }}
              className="relative block overflow-hidden rounded-lg border border-neutral-200/70 dark:border-neutral-800/80 bg-neutral-100 dark:bg-neutral-900"
            >
              {previewMode === "iframe" ? (
                <div className="relative h-full w-full overflow-hidden">
                  <iframe
                    src={url}
                    title={`Preview of ${name}`}
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin"
                    className="pointer-events-none h-[400%] w-[400%] origin-top-left scale-25 border-0 bg-white"
                    style={{ transform: "scale(0.25)", transformOrigin: "top left" }}
                  />
                </div>
              ) : (
                <>
                  {/* Loading shimmer */}
                  {!imgLoaded && !imgError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-100 dark:bg-neutral-900">
                      <div className="h-full w-full animate-pulse bg-gradient-to-br from-neutral-200/80 via-neutral-100 to-neutral-200/80 dark:from-neutral-800/70 dark:via-neutral-900 dark:to-neutral-800/70" />
                      <span className="absolute text-[10px] font-medium text-neutral-400 dark:text-neutral-500">
                        Loading preview…
                      </span>
                    </div>
                  )}

                  {/* Fallback card if screenshot fails or is blocked */}
                  {imgError ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900 dark:to-neutral-950 p-4 text-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={faviconSrc}
                        alt=""
                        width={28}
                        height={28}
                        className="h-7 w-7 rounded-md shadow-sm"
                      />
                      <div className="max-w-full">
                        <p className="truncate text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                          {name}
                        </p>
                        <p className="truncate text-[10px] text-neutral-500 dark:text-neutral-400">
                          {hostname}
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={resolvedPreviewSrc}
                      alt={`Website preview of ${name}`}
                      width={width}
                      height={height}
                      loading="lazy"
                      onLoad={() => setImgLoaded(true)}
                      onError={() => setImgError(true)}
                      className={cn(
                        "h-full w-full object-cover object-top transition-opacity duration-300",
                        imgLoaded ? "opacity-100" : "opacity-0"
                      )}
                    />
                  )}
                </>
              )}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}

export default LinkPreview;
