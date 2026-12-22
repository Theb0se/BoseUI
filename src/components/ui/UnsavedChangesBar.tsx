"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UnsavedChangesBarProps {
  /** Controlled dirty state. */
  dirty?: boolean;
  /** Message displayed in the bar. Default: "You have unsaved changes" */
  message?: string;
  onSave?: () => void | Promise<void>;
  onDiscard?: () => void;
  className?: string;
}

export function UnsavedChangesBar({
  dirty: controlledDirty,
  message = "You have unsaved changes",
  onSave,
  onDiscard,
  className,
}: UnsavedChangesBarProps) {
  const isControlled = controlledDirty !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [internalDirty, setInternalDirty] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const dirty = isControlled ? controlledDirty : internalDirty;

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave?.();
      await new Promise((r) => setTimeout(r, 450));
      setSavedFlash(true);
      setTimeout(() => {
        setSavedFlash(false);
        if (!isControlled) setInternalDirty(false);
      }, 650);
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    onDiscard?.();
    if (!isControlled) setInternalDirty(false);
  };

  return (
    <div className={cn("flex w-full max-w-lg flex-col items-center gap-3", className)}>
      <AnimatePresence mode="wait">
        {dirty ? (
          <motion.div
            key="bar"
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-2.5 text-white shadow-lg dark:border-neutral-200 dark:bg-white dark:text-neutral-950"
          >
            <span className="inline-flex items-center gap-2 text-xs font-medium">
              <span
                aria-hidden="true"
                className={cn(
                  "h-2 w-2 rounded-full",
                  savedFlash ? "bg-emerald-400" : "bg-amber-400"
                )}
              />
              <span>{savedFlash ? "Changes saved" : message}</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={saving || savedFlash}
                onClick={handleDiscard}
                className="rounded-md px-2.5 py-1 text-xs font-medium text-neutral-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-45 dark:text-neutral-600 dark:hover:bg-black/5 dark:hover:text-neutral-950"
              >
                Discard
              </button>
              <button
                type="button"
                disabled={saving || savedFlash}
                onClick={handleSave}
                className="inline-flex min-w-[74px] items-center justify-center gap-1.5 rounded-md bg-white px-3 py-1 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-200 disabled:opacity-80 dark:bg-neutral-950 dark:text-white dark:hover:bg-neutral-800"
              >
                {saving ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : savedFlash ? (
                  <Check className="h-3 w-3 stroke-[2.5] text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <span>Save</span>
                )}
              </button>
            </div>
          </motion.div>
        ) : (
          !isControlled && (
            <button
              key="trigger"
              type="button"
              onClick={() => setInternalDirty(true)}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:text-neutral-300"
            >
              Simulate unsaved edit
            </button>
          )
        )}
      </AnimatePresence>
    </div>
  );
}

export default UnsavedChangesBar;
