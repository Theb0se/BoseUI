"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { cn } from "@/lib/utils";
import { CursorFollower } from "@/components/ui/CursorFollower";
import { ArrowUpRight, Sparkles, MousePointerClick } from "lucide-react";

const PageCursorActiveContext = createContext(false);

export function usePageCursorActive(): boolean {
  return useContext(PageCursorActiveContext);
}

export interface PageCursorFollowerProps {
  children: React.ReactNode;
  accentColor?: string;
  ringStiffness?: number;
  ringDamping?: number;
  ringSize?: number;
}

/**
 * Replaces the main OS pointer across the `/components/cursor-follower` page
 * with the coupled dual-spring CursorFollower on fine-pointer desktop devices.
 */
export function PageCursorFollower({
  children,
  accentColor,
  ringStiffness = 260,
  ringDamping = 22,
  ringSize = 34,
}: PageCursorFollowerProps) {
  const shouldReduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [finePointer, setFinePointer] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const visibleRef = useRef(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const dotX = useSpring(rawX, { stiffness: 750, damping: 35, mass: 0.1 });
  const dotY = useSpring(rawY, { stiffness: 750, damping: 35, mass: 0.1 });

  const ringX = useSpring(rawX, {
    stiffness: ringStiffness,
    damping: ringDamping,
    mass: 0.35,
  });
  const ringY = useSpring(rawY, {
    stiffness: ringStiffness,
    damping: ringDamping,
    mass: 0.35,
  });

  useEffect(() => {
    setMounted(true);
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
    setFinePointer(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const enabled = mounted && finePointer && !shouldReduceMotion;

  useEffect(() => {
    if (!enabled) {
      visibleRef.current = false;
      setVisible(false);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      if (!visibleRef.current) {
        rawX.jump(x);
        rawY.jump(y);
        dotX.jump(x);
        dotY.jump(y);
        ringX.jump(x);
        ringY.jump(y);
        visibleRef.current = true;
        setVisible(true);
      } else {
        rawX.set(x);
        rawY.set(y);
      }

      const target = e.target as HTMLElement | null;
      const labeledEl = target?.closest("[data-cursor-label]") as HTMLElement | null;
      if (labeledEl) {
        setActiveLabel(labeledEl.getAttribute("data-cursor-label"));
        setIsInteractive(false);
      } else {
        setActiveLabel(null);
        const interactiveEl = target?.closest(
          "a, button, [role='button'], [role='tab'], input, select, textarea, summary, label"
        );
        setIsInteractive(Boolean(interactiveEl));
      }
    };

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);
    const handleLeave = () => {
      visibleRef.current = false;
      setVisible(false);
      setIsPressed(false);
      setActiveLabel(null);
      setIsInteractive(false);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    window.addEventListener("blur", handleLeave);
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("blur", handleLeave);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [enabled, rawX, rawY, dotX, dotY, ringX, ringY]);

  return (
    <PageCursorActiveContext.Provider value={enabled}>
      {enabled && (
        <style data-page-cursor-follower="true">{`
          @media (hover: hover) and (pointer: fine) {
            html, html * { cursor: none !important; }
          }
        `}</style>
      )}

      {children}

      {enabled &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[99999] overflow-hidden"
          >
            <AnimatePresence>
              {visible && (
                <>
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{
                      opacity: activeLabel ? 0 : 1,
                      scale: isPressed ? 0.7 : 1,
                    }}
                    exit={{ opacity: 0, scale: 0 }}
                    style={{
                      x: dotX,
                      y: dotY,
                      translateX: "-50%",
                      translateY: "-50%",
                      ...(accentColor ? { backgroundColor: accentColor } : {}),
                    }}
                    className="pointer-events-none absolute left-0 top-0 h-2 w-2 rounded-full bg-black dark:bg-white"
                  />

                  <motion.div
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{
                      opacity: 1,
                      scale: isPressed ? 0.86 : isInteractive ? 1.22 : 1,
                      width: activeLabel ? "auto" : ringSize,
                      height: activeLabel ? 30 : ringSize,
                    }}
                    exit={{ opacity: 0, scale: 0.4 }}
                    transition={{
                      width: { type: "spring", stiffness: 380, damping: 28 },
                      height: { type: "spring", stiffness: 380, damping: 28 },
                      scale: { type: "spring", stiffness: 420, damping: 28 },
                    }}
                    style={{
                      x: ringX,
                      y: ringY,
                      translateX: "-50%",
                      translateY: "-50%",
                      ...(accentColor ? { borderColor: accentColor } : {}),
                    }}
                    className={cn(
                      "pointer-events-none absolute left-0 top-0 flex items-center justify-center rounded-full border transition-colors duration-150",
                      activeLabel
                        ? "border-black bg-black px-3 text-white shadow-lg dark:border-white dark:bg-white dark:text-black"
                        : isInteractive
                          ? "border-rose-500 bg-rose-500/10 backdrop-blur-[1px] dark:border-rose-400 dark:bg-rose-400/10"
                          : "border-black bg-black/5 backdrop-blur-sm dark:border-white dark:bg-white/10"
                    )}
                  >
                    {activeLabel && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        className="whitespace-nowrap font-mono text-[10px] font-semibold tracking-wider text-white dark:text-black"
                      >
                        {activeLabel}
                      </motion.span>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>,
          document.body
        )}
    </PageCursorActiveContext.Provider>
  );
}

/**
 * Interactive preview stage for CursorFollower.
 * Uses the page-level CursorFollower when active on `/components/cursor-follower`,
 * or falls back to a self-contained <CursorFollower> stage elsewhere.
 */
export function CursorFollowerPreviewStage({
  className,
}: {
  className?: string;
}) {
  const pageCursorActive = usePageCursorActive();
  const stageRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isInside, setIsInside] = useState(false);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    setCoords({
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top),
    });
  };

  const innerStage = (
    <div className="flex flex-col gap-5 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 pr-24">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-rose-600 dark:text-rose-400">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 dark:bg-rose-400" />
            {pageCursorActive ? "Page Cursor Active" : "Dual-Spring Stage"}
          </span>
          <h3 className="mt-2 text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
            Move across the page or hover a card below
          </h3>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            Targets with <code className="font-mono">data-cursor-label</code>{" "}
            morph the trailing cursor ring into a contextual HUD pill.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div
          data-cursor-label="OPEN PROJECT ↗"
          className="group rounded-xl border border-neutral-200/90 bg-white p-4 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-600"
        >
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span className="font-mono text-[10px] uppercase tracking-wider">
              Case Study
            </span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-neutral-950 dark:text-white">
            Kinetic Portfolio
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            Morphs ring to &ldquo;OPEN PROJECT ↗&rdquo;.
          </p>
        </div>

        <div
          data-cursor-label="INSPECT SPRING"
          className="group rounded-xl border border-neutral-200/90 bg-white p-4 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-600"
        >
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span className="font-mono text-[10px] uppercase tracking-wider">
              Physics
            </span>
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-neutral-950 dark:text-white">
            Coupled Dual Spring
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            Inner dot leads; outer ring trails smoothly.
          </p>
        </div>

        <button
          type="button"
          data-cursor-label="CLICK & HOLD"
          className="group flex flex-col justify-between rounded-xl border border-neutral-200/90 bg-white p-4 text-left transition-colors hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-600"
        >
          <div className="flex w-full items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span className="font-mono text-[10px] uppercase tracking-wider">
              Tactile Press
            </span>
            <MousePointerClick className="h-3.5 w-3.5" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-semibold text-neutral-950 dark:text-white">
              Press &amp; Recoil
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              Click down to see scale compression.
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  if (pageCursorActive) {
    return (
      <div
        ref={stageRef}
        onMouseEnter={() => setIsInside(true)}
        onMouseLeave={() => setIsInside(false)}
        onMouseMove={handleStageMouseMove}
        className={cn(
          "relative w-full max-w-3xl overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 select-none dark:border-[#222222] dark:bg-black",
          className
        )}
      >
        <div className="pointer-events-none absolute right-3.5 top-3.5 z-20 flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[10px] text-neutral-500 dark:border-[#262626] dark:bg-[#0A0A0A] dark:text-neutral-400">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full transition-colors",
              isInside
                ? "bg-rose-500 dark:bg-rose-400"
                : "bg-neutral-300 dark:bg-neutral-700"
            )}
          />
          <span>
            X:{coords.x.toString().padStart(3, "0")} Y:
            {coords.y.toString().padStart(3, "0")}
          </span>
        </div>
        {innerStage}
      </div>
    );
  }

  return (
    <CursorFollower className={cn("w-full max-w-3xl", className)}>
      {innerStage}
    </CursorFollower>
  );
}
