"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ContactSheetFrame {
  id: string;
  frameNumber: string;
  src: string;
  alt: string;
  caption?: string;
}

export interface ContactSheetGalleryProps {
  /** Frames displayed on the 35mm contact sheet. */
  frames?: ContactSheetFrame[];
  /** Film stock label printed along the top edge. */
  filmStock?: string;
  /** Additional Tailwind CSS classes for the sheet container. */
  className?: string;
}

const DEFAULT_FRAMES: ContactSheetFrame[] = [
  {
    id: "f1",
    frameNumber: "01A",
    src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    alt: "Golden hour alpine valley with mist over pine forest",
    caption: "Ridge Mist, 06:14",
  },
  {
    id: "f2",
    frameNumber: "02A",
    src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    alt: "Editorial studio portrait with soft light",
    caption: "Studio Study II",
  },
  {
    id: "f3",
    frameNumber: "03A",
    src: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
    alt: "Botanical floral still life",
    caption: "Botanical Still Life",
  },
  {
    id: "f4",
    frameNumber: "04A",
    src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80",
    alt: "Foggy mountain summit at sunrise",
    caption: "North Pass",
  },
  {
    id: "f5",
    frameNumber: "05A",
    src: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=800&q=80",
    alt: "Dark ocean waves from above",
    caption: "Atlantic Swell",
  },
  {
    id: "f6",
    frameNumber: "06A",
    src: "https://images.unsplash.com/photo-1494500764479-0c8f2919a3d8?auto=format&fit=crop&w=800&q=80",
    alt: "Calm lake reflection at twilight",
    caption: "Glass Horizon",
  },
];

/**
 * 35mm photographer's contact sheet gallery with toggleable grease-pencil
 * selection marks and keyboard-navigable lightbox inspection.
 */
export function ContactSheetGallery({
  frames = DEFAULT_FRAMES,
  filmStock = "KODAK TRI-X 400 · ROLL 14",
  className,
}: ContactSheetGalleryProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedIds, setSelectedIds] = useState<string[]>(["f1", "f4"]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const togglePick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((idx) =>
          idx === null ? null : (idx + 1) % frames.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((idx) =>
          idx === null ? null : (idx - 1 + frames.length) % frames.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, frames.length]);

  const activeFrame = activeIndex !== null ? frames[activeIndex] : null;

  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-black/10 bg-neutral-950 p-4 text-white sm:p-5 dark:border-white/10",
        className
      )}
    >
      {/* Film Header Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
        <span>{filmStock}</span>
        <span>
          {selectedIds.length} / {frames.length} Selected
        </span>
      </div>

      {/* Contact Sheet Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {frames.map((frame, index) => {
          const isPicked = selectedIds.includes(frame.id);
          return (
            <div key={frame.id} className="group relative">
              <div className="mb-1 flex items-center justify-between px-0.5 font-mono text-[10px] text-white/45">
                <span>{frame.frameNumber}</span>
                <button
                  type="button"
                  onClick={(e) => togglePick(frame.id, e)}
                  aria-label={
                    isPicked
                      ? `Deselect frame ${frame.frameNumber}`
                      : `Select frame ${frame.frameNumber}`
                  }
                  aria-pressed={isPicked}
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60",
                    isPicked
                      ? "bg-red-500/20 text-red-400"
                      : "text-white/40 hover:bg-white/10 hover:text-white/80"
                  )}
                >
                  <Check className="h-2.5 w-2.5" />
                  <span>{isPicked ? "Pick" : "Mark"}</span>
                </button>
              </div>

              <motion.button
                type="button"
                onClick={() => setActiveIndex(index)}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                aria-label={`Inspect frame ${frame.frameNumber}: ${frame.alt}`}
                className="relative block aspect-[4/3] w-full overflow-hidden rounded-sm border border-white/15 bg-neutral-900 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <img
                  src={frame.src}
                  alt={frame.alt}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Animated Grease-Pencil Selection Frame */}
                {isPicked && (
                  <svg
                    viewBox="0 0 100 75"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <motion.rect
                      x="3"
                      y="3"
                      width="94"
                      height="69"
                      rx="2"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2.5"
                      initial={shouldReduceMotion ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
                    />
                  </svg>
                )}
              </motion.button>
            </div>
          );
        })}
      </div>

      {/* Lightbox Loupe */}
      <AnimatePresence>
        {activeFrame && activeIndex !== null && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Frame ${activeFrame.frameNumber}`}
          >
            <motion.div
              initial={shouldReduceMotion ? false : { scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-neutral-950 p-3 text-white shadow-2xl"
            >
              <div className="mb-2.5 flex items-center justify-between px-1 font-mono text-xs text-white/70">
                <span>
                  {activeFrame.frameNumber}
                  {activeFrame.caption ? ` · ${activeFrame.caption}` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close lightbox"
                  className="rounded-lg p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-neutral-900">
                <img
                  src={activeFrame.src}
                  alt={activeFrame.alt}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (activeIndex - 1 + frames.length) % frames.length
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-white/80 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <span className="font-mono text-[11px] text-white/45">
                  {activeIndex + 1} / {frames.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((activeIndex + 1) % frames.length)
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-white/80 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
