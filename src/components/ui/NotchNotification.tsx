"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronDown,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type NotchNotificationVariant =
  | "default"
  | "success"
  | "error"
  | "warning"
  | "info";

export type NotchNotificationPosition =
  | "top-center"
  | "top-left"
  | "top-right";

export interface NotchNotificationProps {
  /** Notification heading displayed in compact and expanded states */
  title: string;
  /** Supporting notification text revealed on expansion */
  description?: string;
  /** Custom React icon or element replacing the default variant icon */
  icon?: React.ReactNode;
  /** Auto-dismiss duration in milliseconds. Use 0 to disable auto-dismiss. */
  duration?: number;
  /** Viewport edge alignment. Always anchored to the top edge. */
  position?: NotchNotificationPosition;
  /** Semantic visual variant affecting icon and subtle accent indicators */
  variant?: NotchNotificationVariant;
  /** Callback fired when the notification surface is clicked */
  onClick?: () => void;
  /** Callback fired after the notification dismisses */
  onDismiss?: () => void;
  /** Whether clicking the pill expands/collapses detailed content */
  expandable?: boolean;
  /** Initial expanded state */
  defaultExpanded?: boolean;
  /** Controlled visibility flag. Defaults to true. */
  open?: boolean;
  /** Whether to show the manual dismiss button and allow Escape dismissal */
  dismissible?: boolean;
  /** Enables subtle backdrop blur on the dark translucent surface */
  backdropBlur?: boolean;
  /** Optional short trailing label shown in the expanded header (e.g. "now") */
  meta?: string;
  /** Optional custom content or action buttons revealed in the expanded panel */
  children?: React.ReactNode;
  /** Optional CSS class overrides */
  className?: string;
  /** Renders within the current flow instead of fixed viewport positioning */
  inline?: boolean;
}

export interface NotchNotificationOptions
  extends Omit<NotchNotificationProps, "open" | "inline"> {
  /** Optional unique identifier; auto-generated when omitted */
  id?: string;
}

export interface NotchNotificationItem extends NotchNotificationOptions {
  id: string;
  createdAt: number;
}

export interface NotchNotificationProviderProps {
  children: React.ReactNode;
  /** Default viewport position for stacked notifications */
  position?: NotchNotificationPosition;
  /** Default auto-dismiss duration in ms (0 disables auto-dismiss) */
  defaultDuration?: number;
  /** Maximum number of visible notifications stacked simultaneously */
  maxVisible?: number;
  /** Optional class name applied to the fixed stack container */
  containerClassName?: string;
}

export interface NotchNotificationManagerAPI {
  notifications: NotchNotificationItem[];
  notify: (options: NotchNotificationOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
  success: (
    title: string,
    options?: Omit<NotchNotificationOptions, "title" | "variant">
  ) => string;
  error: (
    title: string,
    options?: Omit<NotchNotificationOptions, "title" | "variant">
  ) => string;
  warning: (
    title: string,
    options?: Omit<NotchNotificationOptions, "title" | "variant">
  ) => string;
  info: (
    title: string,
    options?: Omit<NotchNotificationOptions, "title" | "variant">
  ) => string;
}

/* -------------------------------------------------------------------------- */
/* Motion & Visual Tokens                                                     */
/* -------------------------------------------------------------------------- */

const ENTRY_SPRING: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 26,
  mass: 0.9,
  restDelta: 0.001,
};

const MORPH_SPRING: Transition = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.9,
  restDelta: 0.001,
};

const EXIT_TRANSITION: Transition = {
  duration: 0.34,
  ease: [0.32, 0.72, 0, 1],
};

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const REDUCED_TRANSITION: Transition = {
  duration: 0.14,
  ease: "easeOut",
};

interface VariantConfig {
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  dotColor: string;
  ringColor: string;
  progressColor: string;
  badgeBg: string;
  label: string;
}

const VARIANT_CONFIG: Record<NotchNotificationVariant, VariantConfig> = {
  default: {
    icon: Bell,
    iconColor: "text-neutral-900 dark:text-white",
    dotColor: "bg-neutral-900 dark:bg-white",
    ringColor: "bg-neutral-900/25 dark:bg-white/30",
    progressColor: "bg-neutral-900/40 dark:bg-white/45",
    badgeBg:
      "bg-neutral-900/[0.06] border-neutral-900/10 dark:bg-white/10 dark:border-white/10",
    label: "Notice",
  },
  success: {
    icon: CheckCircle2,
    iconColor: "text-emerald-600 dark:text-emerald-400",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
    ringColor: "bg-emerald-500/30 dark:bg-emerald-400/35",
    progressColor: "bg-emerald-500/75 dark:bg-emerald-400/75",
    badgeBg:
      "bg-emerald-500/10 border-emerald-500/20 dark:bg-emerald-400/12 dark:border-emerald-400/20",
    label: "Success",
  },
  error: {
    icon: AlertCircle,
    iconColor: "text-rose-600 dark:text-rose-400",
    dotColor: "bg-rose-500 dark:bg-rose-400",
    ringColor: "bg-rose-500/30 dark:bg-rose-400/35",
    progressColor: "bg-rose-500/75 dark:bg-rose-400/75",
    badgeBg:
      "bg-rose-500/10 border-rose-500/20 dark:bg-rose-400/12 dark:border-rose-400/20",
    label: "Error",
  },
  warning: {
    icon: AlertTriangle,
    iconColor: "text-amber-600 dark:text-amber-400",
    dotColor: "bg-amber-500 dark:bg-amber-400",
    ringColor: "bg-amber-500/30 dark:bg-amber-400/35",
    progressColor: "bg-amber-500/75 dark:bg-amber-400/75",
    badgeBg:
      "bg-amber-500/10 border-amber-500/25 dark:bg-amber-400/12 dark:border-amber-400/20",
    label: "Warning",
  },
  info: {
    icon: Info,
    iconColor: "text-sky-600 dark:text-sky-400",
    dotColor: "bg-sky-500 dark:bg-sky-400",
    ringColor: "bg-sky-500/30 dark:bg-sky-400/35",
    progressColor: "bg-sky-500/75 dark:bg-sky-400/75",
    badgeBg:
      "bg-sky-500/10 border-sky-500/20 dark:bg-sky-400/12 dark:border-sky-400/20",
    label: "Info",
  },
};

function getPositionAlignment(position: NotchNotificationPosition): string {
  switch (position) {
    case "top-left":
      return "left-0 items-start pl-3 sm:pl-5";
    case "top-right":
      return "right-0 items-end pr-3 sm:pr-5";
    case "top-center":
    default:
      return "inset-x-0 items-center px-3";
  }
}

function getTransformOrigin(position: NotchNotificationPosition): string {
  switch (position) {
    case "top-left":
      return "top left";
    case "top-right":
      return "top right";
    case "top-center":
    default:
      return "top center";
  }
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'button, a, input, textarea, select, [role="button"][data-notch-action="true"]'
    )
  );
}

/* -------------------------------------------------------------------------- */
/* Core Animated Notification Pill                                            */
/* -------------------------------------------------------------------------- */

export interface NotchNotificationCardProps
  extends Omit<NotchNotificationProps, "open" | "inline"> {
  /** Controlled dismissal trigger handled by parent AnimatePresence */
  onRequestDismiss: () => void;
  /** Whether this notification is physically attached to the top viewport edge with notch ears */
  attached?: boolean;
}

export const NotchNotificationCard = React.forwardRef<
  HTMLDivElement,
  NotchNotificationCardProps
>(function NotchNotificationCard(
  {
    title,
    description,
    icon,
    duration = 5000,
    position = "top-center",
    variant = "default",
    onClick,
    onDismiss,
    onRequestDismiss,
    expandable = true,
    defaultExpanded = false,
    dismissible = true,
    backdropBlur = true,
    meta,
    children,
    className,
    attached = true,
  },
  ref
) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [expanded, setExpanded] = useState<boolean>(
    expandable ? defaultExpanded : false
  );
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [progressKey, setProgressKey] = useState<number>(0);

  const remainingRef = useRef<number>(duration);
  const startedAtRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasDismissedRef = useRef<boolean>(false);
  const onDismissRef = useRef(onDismiss);
  const onRequestDismissRef = useRef(onRequestDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
    onRequestDismissRef.current = onRequestDismiss;
  }, [onDismiss, onRequestDismiss]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const triggerDismiss = useCallback(() => {
    if (hasDismissedRef.current) return;
    hasDismissedRef.current = true;
    clearTimer();
    setIsClosing(true);
    onRequestDismissRef.current();
    onDismissRef.current?.();
  }, [clearTimer]);

  // Reset remaining timer if duration prop changes
  useEffect(() => {
    remainingRef.current = duration;
    setProgressKey((k) => k + 1);
  }, [duration]);

  // Auto-dismiss lifecycle with pause-on-hover/focus support
  useEffect(() => {
    if (duration <= 0 || isPaused || hasDismissedRef.current) {
      clearTimer();
      return;
    }

    const waitMs = Math.max(0, remainingRef.current);
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      triggerDismiss();
    }, waitMs);

    return () => {
      clearTimer();
      if (startedAtRef.current > 0) {
        const elapsed = Date.now() - startedAtRef.current;
        remainingRef.current = Math.max(0, remainingRef.current - elapsed);
        startedAtRef.current = 0;
      }
    };
  }, [duration, isPaused, triggerDismiss, clearTimer, progressKey]);

  const config = VARIANT_CONFIG[variant];
  const DefaultIcon = config.icon;
  const hasDetails = Boolean(description || children);
  const canExpand = expandable && hasDetails;

  const toggleExpand = () => {
    if (!canExpand) return;
    setExpanded((prev) => !prev);
  };

  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(e.target)) return;
    onClick?.();
    if (canExpand) {
      toggleExpand();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(e.target)) return;

    if (e.key === "Escape") {
      e.stopPropagation();
      if (expanded && canExpand) {
        setExpanded(false);
      } else if (dismissible) {
        triggerDismiss();
      }
      return;
    }

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.();
      if (canExpand) {
        toggleExpand();
      }
    }
  };

  const isAssertive = variant === "error";
  const transformOrigin = getTransformOrigin(position);
  const layoutTransition = shouldReduceMotion ? REDUCED_TRANSITION : MORPH_SPRING;
  const entryTransition = shouldReduceMotion ? REDUCED_TRANSITION : ENTRY_SPRING;
  const exitTransition = shouldReduceMotion ? REDUCED_TRANSITION : EXIT_TRANSITION;

  return (
    <motion.div
      ref={ref}
      layout
      role={isAssertive ? "alert" : "status"}
      aria-live={isAssertive ? "assertive" : "polite"}
      aria-atomic="true"
      aria-expanded={canExpand ? expanded : undefined}
      tabIndex={0}
      onClick={handleSurfaceClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      whileTap={
        !shouldReduceMotion && canExpand && !expanded
          ? { scale: 0.985 }
          : undefined
      }
      style={{
        transformOrigin,
        willChange: "transform, opacity",
        paddingTop: attached ? "env(safe-area-inset-top, 0px)" : undefined,
      }}
      initial={
        shouldReduceMotion
          ? { opacity: 0 }
          : attached
            ? {
                opacity: 1,
                y: "-100%",
                scaleX: 0.78,
              }
            : {
                opacity: 0,
                y: -24,
                scaleX: 0.88,
                scaleY: 0.85,
              }
      }
      animate={
        shouldReduceMotion
          ? { opacity: 1 }
          : {
              opacity: 1,
              y: 0,
              scaleX: 1,
              scaleY: 1,
            }
      }
      exit={
        shouldReduceMotion
          ? { opacity: 0 }
          : attached
            ? {
                opacity: 0,
                scaleX: 0.22,
                scaleY: 0,
                y: -4,
                transition: exitTransition,
              }
            : {
                opacity: 0,
                scale: 0.78,
                y: -12,
                transition: {
                  duration: 0.26,
                  ease: [0.32, 0.72, 0, 1],
                },
              }
      }
      transition={{
        default: entryTransition,
        layout: layoutTransition,
      }}
      className={cn(
        "pointer-events-auto relative select-none text-neutral-950 outline-none dark:text-white",
        attached
          ? "rounded-t-none rounded-b-[20px] bg-white dark:bg-[#0a0a0c]"
          : "rounded-[20px] bg-white/95 dark:bg-[#0a0a0c]/95",
        attached && expanded && "rounded-b-[26px]",
        !attached && expanded && "rounded-[24px]",
        "shadow-[0_14px_34px_-12px_rgba(0,0,0,0.16),0_3px_10px_rgba(0,0,0,0.08)] dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.72),0_4px_12px_rgba(0,0,0,0.42)]",
        "focus-visible:ring-2 focus-visible:ring-neutral-900/25 focus-visible:ring-offset-0 dark:focus-visible:ring-white/35",
        backdropBlur && !attached && "backdrop-blur-2xl",
        canExpand && "cursor-pointer",
        className
      )}
    >
      {/* Concave MacBook-style top notch ear fillets fused to top edge */}
      {attached && (
        <>
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -left-[13.5px] top-0 h-[14px] w-[14px] fill-white dark:fill-[#0a0a0c]"
          >
            <path d="M14 0H0C7.732 0 14 6.268 14 14V0Z" />
          </svg>
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -right-[13.5px] top-0 h-[14px] w-[14px] fill-white dark:fill-[#0a0a0c]"
          >
            <path d="M0 0H14C6.268 0 0 6.268 0 14V0Z" />
          </svg>
        </>
      )}

      {/* Clipped inner notch surface */}
      <div
        className={cn(
          "relative overflow-hidden transition-opacity duration-100",
          isClosing && "opacity-0",
          attached
            ? cn(
                "border-x border-b border-t-0 border-neutral-900/[0.09] dark:border-white/[0.08]",
                expanded
                  ? "w-[min(calc(100vw-2.5rem),384px)] rounded-b-[26px] px-4 pb-4 pt-3.5"
                  : "w-auto min-w-[180px] max-w-[min(calc(100vw-2.5rem),340px)] rounded-b-[20px] px-4 pb-2.5 pt-2"
              )
            : cn(
                "border border-neutral-900/[0.09] dark:border-white/[0.1]",
                expanded
                  ? "w-[min(calc(100vw-1.5rem),384px)] rounded-[24px] p-4"
                  : "w-auto max-w-[min(calc(100vw-1.5rem),340px)] rounded-[20px] px-3.5 py-2"
              )
        )}
      >

      <AnimatePresence mode="popLayout" initial={false}>
        {!expanded ? (
          <motion.div
            key="compact"
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }
            }
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: { duration: shouldReduceMotion ? 0.04 : 0.07 },
            }}
            transition={{
              duration: shouldReduceMotion ? 0.08 : 0.18,
              delay: shouldReduceMotion ? 0 : 0.05,
              ease: SMOOTH_EASE,
            }}
            className="flex items-center gap-2.5"
          >
              {/* Variant Icon Badge */}
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                  config.badgeBg,
                  config.iconColor
                )}
              >
                {icon ? (
                  <span className="flex h-3.5 w-3.5 items-center justify-center">
                    {icon}
                  </span>
                ) : (
                  <DefaultIcon className="h-3.5 w-3.5" />
                )}
              </span>

              {/* Compact Label */}
              <span className="truncate text-[13px] font-medium leading-none tracking-[-0.01em] text-neutral-900 dark:text-white/95">
                {title}
              </span>

              {/* Trailing Indicator */}
              <div className="ml-1 flex shrink-0 items-center gap-2">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  {!shouldReduceMotion && (
                    <span
                      className={cn(
                        "absolute inline-flex h-full w-full animate-ping rounded-full opacity-70",
                        config.ringColor
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "relative inline-flex h-2 w-2 rounded-full",
                      config.dotColor
                    )}
                  />
                </span>

                {canExpand && (
                  <ChevronDown
                    className="h-3.5 w-3.5 text-neutral-400 transition-colors dark:text-white/45"
                    aria-hidden="true"
                  />
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="expanded"
              initial={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }
              }
              animate={
                shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
              }
              exit={{
                opacity: 0,
                transition: { duration: shouldReduceMotion ? 0.04 : 0.07 },
              }}
              transition={{
                duration: shouldReduceMotion ? 0.08 : 0.2,
                delay: shouldReduceMotion ? 0 : 0.04,
                ease: SMOOTH_EASE,
              }}
              className="flex flex-col gap-3"
            >
              {/* Expanded Header */}
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border",
                    config.badgeBg,
                    config.iconColor
                  )}
                >
                  {icon ? (
                    <span className="flex h-4 w-4 items-center justify-center">
                      {icon}
                    </span>
                  ) : (
                    <DefaultIcon className="h-4 w-4" />
                  )}
                </span>

                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="truncate text-[14px] font-semibold leading-tight tracking-[-0.01em] text-neutral-950 dark:text-white">
                      {title}
                    </h4>
                    {meta && (
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-neutral-400 dark:text-white/40">
                        {meta}
                      </span>
                    )}
                  </div>

                  {description && (
                    <motion.p
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 4 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: shouldReduceMotion ? 0 : 0.06,
                        duration: shouldReduceMotion ? 0.08 : 0.2,
                      }}
                      className="mt-1 text-[12.5px] leading-relaxed text-neutral-600 dark:text-white/65"
                    >
                      {description}
                    </motion.p>
                  )}
                </div>

                {dismissible && (
                  <button
                    type="button"
                    data-notch-action="true"
                    aria-label="Dismiss notification"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerDismiss();
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-neutral-900/10 bg-neutral-900/[0.04] text-neutral-500 transition-colors hover:bg-neutral-900/[0.1] hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/25 dark:border-white/10 dark:bg-white/[0.06] dark:text-white/60 dark:hover:bg-white/[0.14] dark:hover:text-white dark:focus-visible:ring-white/40"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Optional Custom Content / Actions */}
              {children && (
                <motion.div
                  initial={
                    shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: shouldReduceMotion ? 0 : 0.1,
                    duration: shouldReduceMotion ? 0.08 : 0.22,
                  }}
                  className="border-t border-neutral-900/[0.08] pt-3 dark:border-white/[0.08]"
                >
                  {children}
                </motion.div>
              )}

              {/* Subtle collapse cue */}
              {canExpand && (
                <div className="flex items-center justify-between text-[10.5px] font-medium text-neutral-400 dark:text-white/35">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        config.dotColor
                      )}
                      aria-hidden="true"
                    />
                    {config.label}
                    {duration === 0 && (
                      <span className="font-mono text-[9.5px] uppercase tracking-wider text-neutral-400 dark:text-white/35">
                        · Pinned
                      </span>
                    )}
                  </span>
                  <span>Click to collapse</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Auto-dismiss hairline progress bar */}
        {duration > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-neutral-900/[0.06] dark:bg-white/[0.05]"
          >
            <motion.div
              key={`${progressKey}-${duration}`}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: isPaused ? undefined : 0 }}
              transition={
                isPaused
                  ? { duration: 0 }
                  : { duration: duration / 1000, ease: "linear" }
              }
              style={{ transformOrigin: "left center" }}
              className={cn("h-full w-full", config.progressColor)}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
});

/* -------------------------------------------------------------------------- */
/* Standalone NotchNotification Component                                     */
/* -------------------------------------------------------------------------- */

export function NotchNotification({
  title,
  description,
  icon,
  duration = 5000,
  position = "top-center",
  variant = "default",
  onClick,
  onDismiss,
  expandable = true,
  defaultExpanded = false,
  open = true,
  dismissible = true,
  backdropBlur = true,
  meta,
  children,
  className,
  inline = false,
}: NotchNotificationProps) {
  const [internalVisible, setInternalVisible] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);
  const isVisible = open && internalVisible;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setInternalVisible(true);
    }
  }, [open]);

  const handleRequestDismiss = useCallback(() => {
    setInternalVisible(false);
  }, []);

  const card = (
    <AnimatePresence>
      {isVisible && (
        <NotchNotificationCard
          key="notch-notification"
          title={title}
          description={description}
          icon={icon}
          duration={duration}
          position={position}
          variant={variant}
          onClick={onClick}
          onDismiss={onDismiss}
          onRequestDismiss={handleRequestDismiss}
          expandable={expandable}
          defaultExpanded={defaultExpanded}
          dismissible={dismissible}
          backdropBlur={backdropBlur}
          meta={meta}
          className={className}
        >
          {children}
        </NotchNotificationCard>
      )}
    </AnimatePresence>
  );

  if (inline) {
    return (
      <div
        className={cn(
          "pointer-events-none relative flex w-full flex-col items-center pt-3",
          getPositionAlignment(position)
        )}
      >
        {card}
      </div>
    );
  }

  if (!mounted) return null;

  return createPortal(
    <div
      style={{
        paddingTop: 0,
        zIndex: 2147483647,
      }}
      className={cn(
        "pointer-events-none fixed top-0 z-[2147483647] flex flex-col gap-2",
        getPositionAlignment(position)
      )}
    >
      {card}
    </div>,
    document.body
  );
}

/* -------------------------------------------------------------------------- */
/* Notification Manager / Provider                                            */
/* -------------------------------------------------------------------------- */

const NotchNotificationContext =
  createContext<NotchNotificationManagerAPI | null>(null);

let globalIdCounter = 0;

function createNotificationId(): string {
  globalIdCounter += 1;
  return `notch-${Date.now().toString(36)}-${globalIdCounter}`;
}

export function NotchNotificationProvider({
  children,
  position = "top-center",
  defaultDuration = 5000,
  maxVisible = 4,
  containerClassName,
}: NotchNotificationProviderProps) {
  const [notifications, setNotifications] = useState<NotchNotificationItem[]>(
    []
  );
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dismiss = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const notify = useCallback(
    (options: NotchNotificationOptions): string => {
      const id = options.id ?? createNotificationId();
      const item: NotchNotificationItem = {
        ...options,
        id,
        duration: options.duration ?? defaultDuration,
        position: options.position ?? position,
        createdAt: Date.now(),
      };

      setNotifications((prev) => {
        const withoutDuplicate = prev.filter((n) => n.id !== id);
        const next = [item, ...withoutDuplicate];
        return next.slice(0, Math.max(1, maxVisible));
      });

      return id;
    },
    [defaultDuration, maxVisible, position]
  );

  const success = useCallback(
    (
      title: string,
      options?: Omit<NotchNotificationOptions, "title" | "variant">
    ) => notify({ ...options, title, variant: "success" }),
    [notify]
  );

  const error = useCallback(
    (
      title: string,
      options?: Omit<NotchNotificationOptions, "title" | "variant">
    ) => notify({ ...options, title, variant: "error" }),
    [notify]
  );

  const warning = useCallback(
    (
      title: string,
      options?: Omit<NotchNotificationOptions, "title" | "variant">
    ) => notify({ ...options, title, variant: "warning" }),
    [notify]
  );

  const info = useCallback(
    (
      title: string,
      options?: Omit<NotchNotificationOptions, "title" | "variant">
    ) => notify({ ...options, title, variant: "info" }),
    [notify]
  );

  const value = useMemo<NotchNotificationManagerAPI>(
    () => ({
      notifications,
      notify,
      dismiss,
      dismissAll,
      success,
      error,
      warning,
      info,
    }),
    [notifications, notify, dismiss, dismissAll, success, error, warning, info]
  );

  return (
    <NotchNotificationContext.Provider value={value}>
      {children}

      {/* Fixed Top Viewport Notification Stack (portaled above all stacking contexts) */}
      {mounted &&
        createPortal(
          <div
            aria-label="Notifications"
            style={{
              paddingTop: 0,
              zIndex: 2147483647,
            }}
            className={cn(
              "pointer-events-none fixed top-0 z-[2147483647] flex flex-col gap-2",
              getPositionAlignment(position),
              containerClassName
            )}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {notifications.map((item, index) => (
                <NotchNotificationCard
                  key={item.id}
                  attached={index === 0}
                  title={item.title}
                  description={item.description}
                  icon={item.icon}
                  duration={item.duration}
                  position={item.position ?? position}
                  variant={item.variant}
                  onClick={item.onClick}
                  onDismiss={item.onDismiss}
                  onRequestDismiss={() => dismiss(item.id)}
                  expandable={item.expandable}
                  defaultExpanded={item.defaultExpanded}
                  dismissible={item.dismissible}
                  backdropBlur={item.backdropBlur}
                  meta={item.meta}
                  className={item.className}
                >
                  {item.children}
                </NotchNotificationCard>
              ))}
            </AnimatePresence>
          </div>,
          document.body
        )}
    </NotchNotificationContext.Provider>
  );
}

export function useNotchNotification(): NotchNotificationManagerAPI {
  const ctx = useContext(NotchNotificationContext);
  if (!ctx) {
    throw new Error(
      "useNotchNotification must be used within a <NotchNotificationProvider>."
    );
  }
  return ctx;
}

export default NotchNotification;
