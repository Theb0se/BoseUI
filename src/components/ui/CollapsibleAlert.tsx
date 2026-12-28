"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertTone = "info" | "success" | "warning" | "error";

export interface CollapsibleAlertProps {
  tone?: AlertTone;
  title?: string;
  description?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

const TONE_STYLES: Record<AlertTone, { wrap: string; icon: React.ReactNode }> = {
  info: {
    wrap: "border-sky-200 bg-sky-50/70 text-sky-950 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-100",
    icon: <Info className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />,
  },
  success: {
    wrap: "border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100",
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />,
  },
  warning: {
    wrap: "border-amber-200 bg-amber-50/70 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100",
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />,
  },
  error: {
    wrap: "border-rose-200 bg-rose-50/70 text-rose-950 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-100",
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />,
  },
};

export function CollapsibleAlert({
  tone = "info",
  title = "Registry updated",
  description = "New component manifests are available via the shadcn CLI.",
  dismissible = true,
  onDismiss,
  className,
}: CollapsibleAlertProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(true);
  const style = TONE_STYLES[tone];

  const dismiss = () => {
    setVisible(false);
    onDismiss?.();
  };

  return (
    <div className={cn("w-full max-w-lg", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {visible ? (
          <motion.div
            key="alert"
            role="alert"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                "flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm",
                style.wrap
              )}
            >
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5">{style.icon}</span>
                <div>
                  <p className="font-medium leading-5">{title}</p>
                  {description && (
                    <p className="mt-0.5 text-xs opacity-80">{description}</p>
                  )}
                </div>
              </div>
              {dismissible && (
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Dismiss alert"
                  className="rounded p-0.5 opacity-60 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <button
            key="restore"
            type="button"
            onClick={() => setVisible(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Show alert</span>
          </button>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CollapsibleAlert;
