"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bluetooth,
  Check,
  Link2,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface RadialShareMenuProps {
  /** URL to share. Default: "https://boseui.site" */
  url?: string;
  /** Title/text included with the shared link. Default: "Check out BoseUI" */
  title?: string;
  /** Distance from the center trigger to each orbiting button in px. Default: 88 */
  radius?: number;
  /** Custom icon variant for the main trigger. Default: "send" */
  triggerVariant?: "send" | "share";
  /** Called when an action is selected. */
  onShare?: (channel: string) => void;
  className?: string;
}

interface ShareChannel {
  id: string;
  label: string;
  colorClass: string;
  icon: React.ReactNode;
  href?: string;
  action?: "copy" | "native";
}

const DRAG_THRESHOLD_PX = 26;
const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export function RadialShareMenu({
  url = "https://boseui.site",
  title = "Check out BoseUI — animated React components",
  radius = 88,
  triggerVariant = "send",
  onShare,
  className,
}: RadialShareMenuProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dragVec, setDragVec] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [feedback, setFeedback] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef<string | null>(null);
  const pointerDownTimeRef = useRef<number>(0);
  const ignoreNextClickRef = useRef(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${title} ${url}`);

  const channels: ShareChannel[] = useMemo(
    () => [
      {
        id: "whatsapp",
        label: "WhatsApp",
        colorClass: "bg-[#25D366] text-white hover:bg-[#1fb858]",
        icon: <MessageCircle className="h-4 w-4" aria-hidden="true" />,
        href: `https://wa.me/?text=${encodedText}`,
      },
      {
        id: "x",
        label: "X",
        colorClass:
          "bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200",
        icon: <span className="text-xs font-bold leading-none">𝕏</span>,
        href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodedUrl}`,
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        colorClass: "bg-[#0A66C2] text-white hover:bg-[#0958a8]",
        icon: <span className="text-[11px] font-bold leading-none">in</span>,
        href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      },
      {
        id: "sms",
        label: "SMS",
        colorClass: "bg-emerald-600 text-white hover:bg-emerald-500",
        icon: <MessageSquare className="h-4 w-4" aria-hidden="true" />,
        href: `sms:?&body=${encodedText}`,
      },
      {
        id: "email",
        label: "Email",
        colorClass: "bg-sky-600 text-white hover:bg-sky-500",
        icon: <Mail className="h-4 w-4" aria-hidden="true" />,
        href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodedText}`,
      },
      {
        id: "nearby",
        label: "Bluetooth / Share",
        colorClass: "bg-indigo-600 text-white hover:bg-indigo-500",
        icon: <Bluetooth className="h-4 w-4" aria-hidden="true" />,
        action: "native",
      },
      {
        id: "copy",
        label: "Copy link",
        colorClass:
          "bg-neutral-100 text-neutral-900 border border-neutral-300 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-white dark:border-neutral-700 dark:hover:bg-neutral-700",
        icon:
          feedback === "Copied!" ? (
            <Check
              className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <Link2 className="h-4 w-4" aria-hidden="true" />
          ),
        action: "copy",
      },
    ],
    [encodedText, encodedUrl, title, feedback]
  );

  // Orbiting icon positions starting at 12 o'clock (-90deg)
  const positions = useMemo(
    () =>
      channels.map((_, idx) => {
        const angleDeg = -90 + (360 / channels.length) * idx;
        const angleRad = (angleDeg * Math.PI) / 180;
        return {
          x: Math.round(Math.cos(angleRad) * radius),
          y: Math.round(Math.sin(angleRad) * radius),
        };
      }),
    [channels, radius]
  );

  const showToast = useCallback((msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 1600);
  }, []);

  const executeChannel = useCallback(
    async (channel: ShareChannel, openHref = false) => {
      onShare?.(channel.id);

      if (channel.action === "copy") {
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          // Clipboard may be unavailable
        }
        showToast("Copied!");
        setOpen(false);
        return;
      }

      if (channel.action === "native") {
        if (typeof navigator !== "undefined" && navigator.share) {
          try {
            await navigator.share({ title, text: title, url });
            setOpen(false);
            return;
          } catch {
            // User cancelled or share failed
          }
        }
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          // Clipboard may be unavailable
        }
        showToast("Link copied");
        setOpen(false);
        return;
      }

      if (openHref && channel.href) {
        window.open(channel.href, "_blank", "noopener,noreferrer");
        showToast(`Opened ${channel.label}`);
      }
      setOpen(false);
    },
    [onShare, showToast, title, url]
  );

  // Pointer relative to center trigger
  const getRelativeVector = useCallback((clientX: number, clientY: number) => {
    const root = rootRef.current;
    if (!root) return { dx: 0, dy: 0, dist: 0 };
    const rect = root.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    return { dx, dy, dist: Math.hypot(dx, dy) };
  }, []);

  const findChannelFromVector = useCallback(
    (dx: number, dy: number, dist: number): string | null => {
      if (dist < DRAG_THRESHOLD_PX) return null;
      let bestId: string | null = null;
      let bestDist = Infinity;
      positions.forEach((pos, idx) => {
        const d = Math.hypot(dx - pos.x, dy - pos.y);
        if (d < bestDist) {
          bestDist = d;
          bestId = channels[idx].id;
        }
      });
      return bestId;
    },
    [channels, positions]
  );

  // Global drag tracking with elastic tether & instant hide on release
  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: PointerEvent) => {
      const { dx, dy, dist } = getRelativeVector(e.clientX, e.clientY);
      const clampedDist = Math.min(dist, radius + 12);
      const scale = dist > 0 ? clampedDist / dist : 0;
      setDragVec({ x: dx * scale, y: dy * scale });

      const nextId = findChannelFromVector(dx, dy, dist);
      activeIdRef.current = nextId;
      setActiveId(nextId);
    };

    const handleUp = () => {
      const pickedId = activeIdRef.current;
      const elapsed = Date.now() - pointerDownTimeRef.current;
      setDragging(false);
      setDragVec({ x: 0, y: 0 });
      activeIdRef.current = null;
      setActiveId(null);
      ignoreNextClickRef.current = true;

      if (pickedId) {
        const picked = channels.find((c) => c.id === pickedId);
        if (picked) {
          void executeChannel(picked, true);
          return;
        }
      }

      // Holding and releasing always hides the icons cleanly
      if (elapsed >= 0) {
        setOpen(false);
      }
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [dragging, getRelativeVector, findChannelFromVector, channels, executeChannel, radius]);

  // Keyboard Escape or outside click closes (for keyboard-opened state)
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleOutside);
    };
  }, [open]);

  const handleTriggerPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    pointerDownTimeRef.current = Date.now();
    activeIdRef.current = null;
    setActiveId(null);
    setDragVec({ x: 0, y: 0 });
    setOpen(true);
    setDragging(true);
  };

  const handleTriggerClick = () => {
    if (ignoreNextClickRef.current) {
      ignoreNextClickRef.current = false;
      return;
    }
    setOpen((v) => !v);
  };

  const activeChannel = channels.find((c) => c.id === activeId);
  const size = radius * 2 + 64;
  const center = size / 2;

  // Center button leans subtly toward the pointer while dragging
  const leanX = dragging && !shouldReduceMotion ? Math.max(-14, Math.min(14, dragVec.x * 0.16)) : 0;
  const leanY = dragging && !shouldReduceMotion ? Math.max(-14, Math.min(14, dragVec.y * 0.16)) : 0;

  return (
    <div
      ref={rootRef}
      style={{ width: size, height: size }}
      className={cn(
        "relative inline-flex select-none items-center justify-center touch-none",
        className
      )}
    >
      {/* Delicate elastic tether line following the drag cursor (no solid bg) */}
      {!shouldReduceMotion && dragging && (Math.abs(dragVec.x) > 8 || Math.abs(dragVec.y) > 8) && (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${size} ${size}`}
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <motion.line
            x1={center}
            y1={center}
            x2={center + dragVec.x}
            y2={center + dragVec.y}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="3 4"
            strokeLinecap="round"
            className="text-neutral-400/70 dark:text-white/30"
          />
          <motion.circle
            cx={center + dragVec.x}
            cy={center + dragVec.y}
            r="4"
            fill="currentColor"
            className="text-neutral-900/50 dark:text-white/60"
          />
        </svg>
      )}

      {/* Floating orbiting share buttons (no background container) */}
      <AnimatePresence>
        {open &&
          channels.map((channel, idx) => {
            const base = positions[idx];
            const isHighlighted = activeId === channel.id;

            // Magnetic pull toward pointer when dragging near this icon
            let pullX = 0;
            let pullY = 0;
            if (dragging && !shouldReduceMotion) {
              const distToIcon = Math.hypot(dragVec.x - base.x, dragVec.y - base.y);
              if (distToIcon < 72) {
                const strength = (1 - distToIcon / 72) * 0.22;
                pullX = (dragVec.x - base.x) * strength;
                pullY = (dragVec.y - base.y) * strength;
              }
            }

            const targetX = base.x + pullX;
            const targetY = base.y + pullY;

            const sharedClass = cn(
              "group/item absolute flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-[box-shadow,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-[#0A0A0B]",
              channel.colorClass,
              isHighlighted &&
                "ring-2 ring-neutral-950 ring-offset-2 shadow-xl dark:ring-white dark:ring-offset-[#0A0A0B]"
            );

            const motionProps = {
              initial: shouldReduceMotion
                ? { opacity: 0, x: base.x, y: base.y, scale: 1 }
                : { opacity: 0, x: 0, y: 0, scale: 0.45 },
              animate: {
                opacity: 1,
                x: targetX,
                y: targetY,
                scale: isHighlighted && !shouldReduceMotion ? 1.28 : 1,
              },
              exit: shouldReduceMotion
                ? { opacity: 0, x: base.x, y: base.y, scale: 1 }
                : {
                    opacity: 0,
                    x: 0,
                    y: 0,
                    scale: 0.4,
                    transition: { duration: 0.18, ease: SMOOTH_EASE },
                  },
              transition: shouldReduceMotion
                ? { duration: 0.14 }
                : dragging && isHighlighted
                  ? { type: "spring" as const, stiffness: 520, damping: 28, mass: 0.6 }
                  : {
                      type: "spring" as const,
                      stiffness: 360,
                      damping: 26,
                      mass: 0.78,
                      delay: dragging ? 0 : idx * 0.016,
                    },
              whileHover: shouldReduceMotion ? undefined : { scale: 1.15 },
              whileTap: shouldReduceMotion ? undefined : { scale: 0.94 },
            };

            const tooltip = (
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-neutral-950 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm transition-opacity duration-150 dark:bg-white dark:text-neutral-950",
                  isHighlighted
                    ? "opacity-100"
                    : "opacity-0 group-hover/item:opacity-100 group-focus-visible/item:opacity-100"
                )}
              >
                {channel.label}
              </span>
            );

            if (channel.href) {
              return (
                <motion.a
                  key={channel.id}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Share via ${channel.label}`}
                  onClick={() => void executeChannel(channel, false)}
                  className={sharedClass}
                  style={{ zIndex: isHighlighted ? 20 : 5 }}
                  {...motionProps}
                >
                  {channel.icon}
                  {tooltip}
                </motion.a>
              );
            }

            return (
              <motion.button
                key={channel.id}
                type="button"
                aria-label={channel.label}
                onClick={() => void executeChannel(channel, false)}
                className={sharedClass}
                style={{ zIndex: isHighlighted ? 20 : 5 }}
                {...motionProps}
              >
                {channel.icon}
                {tooltip}
              </motion.button>
            );
          })}
      </AnimatePresence>

      {/* Center Send / Share trigger leaning elastically toward pointer */}
      <motion.button
        type="button"
        onPointerDown={handleTriggerPointerDown}
        onClick={handleTriggerClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
        animate={{ x: leanX, y: leanY, scale: dragging && !shouldReduceMotion ? 0.94 : 1 }}
        transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.6 }}
        aria-expanded={open}
        aria-label={open ? "Release or press Escape to close share menu" : "Hold and drag to share"}
        title="Hold & drag to share"
        className={cn(
          "relative z-10 flex h-12 w-12 cursor-grab items-center justify-center rounded-full shadow-lg transition-colors active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-[#0A0A0B]",
          open
            ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
            : "bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open && !dragging ? (
            <motion.span
              key="close"
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotate: -90, scale: 0.7 }
              }
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotate: 90, scale: 0.7 }
              }
              transition={{ duration: 0.16, ease: SMOOTH_EASE }}
              className="inline-flex"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key={triggerVariant}
              initial={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }
              }
              transition={{ duration: 0.16, ease: SMOOTH_EASE }}
              className="inline-flex"
            >
              <Send
                className="h-[18px] w-[18px] -translate-x-[1px] translate-y-[1px]"
                aria-hidden="true"
              />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Brief feedback or active release label */}
      <AnimatePresence mode="wait">
        {feedback ? (
          <motion.span
            key="feedback"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="pointer-events-none absolute -bottom-2 rounded-full bg-neutral-950 px-2.5 py-0.5 text-[11px] font-medium text-white shadow-sm dark:bg-white dark:text-neutral-950"
          >
            {feedback}
          </motion.span>
        ) : dragging && activeChannel ? (
          <motion.span
            key="hint"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="pointer-events-none absolute -bottom-2 rounded-full bg-neutral-900 px-2.5 py-0.5 text-[11px] font-medium text-white shadow-sm dark:bg-white dark:text-neutral-950"
          >
            Release for {activeChannel.label}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default RadialShareMenu;
