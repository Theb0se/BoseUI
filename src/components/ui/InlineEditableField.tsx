"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type InlineEditableSize = "sm" | "md" | "lg" | "title";

export interface InlineEditableFieldProps {
  /** Controlled text value. */
  value?: string;
  /** Initial value when uncontrolled. Default: "Q4 Design System Audit" */
  defaultValue?: string;
  /** Placeholder shown when empty. Default: "Click to add title..." */
  placeholder?: string;
  /** Accessible label for screen readers. Default: "Editable field" */
  label?: string;
  /** Visual size preset. Default: "title" */
  size?: InlineEditableSize;
  /** Maximum allowed character length. */
  maxLength?: number;
  /** Disables editing. Default: false */
  disabled?: boolean;
  /** Commit changes automatically on blur. Default: true */
  saveOnBlur?: boolean;
  /** Optional synchronous validator returning an error message or null. */
  validate?: (nextValue: string) => string | null;
  /** Callback fired when a valid change is saved. */
  onSave?: (nextValue: string) => void;
  /** Callback fired when editing is cancelled. */
  onCancel?: () => void;
  /** Spring stiffness coefficient. Default: 420 */
  stiffness?: number;
  /** Spring damping coefficient. Default: 32 */
  damping?: number;
  className?: string;
}

const SIZE_CLASSES: Record<InlineEditableSize, string> = {
  sm: "text-xs leading-5",
  md: "text-sm leading-6",
  lg: "text-base font-medium leading-7",
  title: "text-xl font-semibold tracking-tight leading-8 sm:text-2xl",
};

export function InlineEditableField({
  value: controlledValue,
  defaultValue = "Q4 Design System Audit",
  placeholder = "Click to add title...",
  label = "Editable field",
  size = "title",
  maxLength,
  disabled = false,
  saveOnBlur = true,
  validate,
  onSave,
  onCancel,
  stiffness = 420,
  damping = 32,
  className,
}: InlineEditableFieldProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const errorId = useId();
  const frameId = useId();

  const [internalValue, setInternalValue] = useState(defaultValue);
  const committedValue = isControlled ? controlledValue : internalValue;

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(committedValue);
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);

  useEffect(() => {
    if (!isEditing) {
      setDraft(committedValue);
    }
  }, [committedValue, isEditing]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      const len = inputRef.current.value.length;
      inputRef.current.setSelectionRange(len, len);
    }
  }, [isEditing]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) {
        clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  const spring = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness, damping };

  const enterEdit = () => {
    if (disabled) return;
    setDraft(committedValue);
    setError(null);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft(committedValue);
    setError(null);
    setIsEditing(false);
    onCancel?.();
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const commitEdit = () => {
    const trimmed = draft.trim();
    const validationError = validate ? validate(trimmed) : null;

    if (validationError) {
      setError(validationError);
      setShakeCount((c) => c + 1);
      inputRef.current?.focus();
      return;
    }

    if (trimmed !== committedValue) {
      if (!isControlled) {
        setInternalValue(trimmed);
      }
      onSave?.(trimmed);
      setJustSaved(true);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      savedTimerRef.current = setTimeout(() => setJustSaved(false), 1800);
    }

    setError(null);
    setIsEditing(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitEdit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (!saveOnBlur) return;
    const nextFocus = e.relatedTarget as HTMLElement | null;
    if (nextFocus?.dataset?.inlineAction === "true") {
      return;
    }
    commitEdit();
  };

  return (
    <div className={cn("inline-flex w-full max-w-lg flex-col gap-1.5", className)}>
      <motion.div
        key={error ? shakeCount : "steady"}
        initial={error && !shouldReduceMotion ? { x: 0 } : false}
        animate={
          error && !shouldReduceMotion
            ? { x: [0, -5, 5, -3, 3, 0] }
            : { x: 0 }
        }
        transition={error ? { duration: 0.28, ease: "easeOut" } : spring}
        className="relative flex w-full items-center"
      >
        {isEditing ? (
          <div className="relative flex w-full items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 dark:bg-[#0d0d0f]">
            <motion.span
              layoutId={`inline-frame-${frameId}`}
              transition={spring}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 rounded-lg border",
                error
                  ? "border-rose-500 ring-2 ring-rose-500/20"
                  : "border-neutral-900 ring-2 ring-neutral-900/10 dark:border-white dark:ring-white/15"
              )}
            />
            <input
              ref={inputRef}
              type="text"
              value={draft}
              maxLength={maxLength}
              aria-label={label}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              placeholder={placeholder}
              onChange={(e) => {
                setDraft(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              className={cn(
                "relative z-10 w-full min-w-0 bg-transparent text-neutral-950 placeholder:text-neutral-400 focus:outline-none dark:text-white dark:placeholder:text-neutral-500",
                SIZE_CLASSES[size]
              )}
            />

            <div className="relative z-10 flex shrink-0 items-center gap-1">
              <button
                type="button"
                data-inline-action="true"
                onClick={commitEdit}
                aria-label="Save changes"
                className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-950 text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                data-inline-action="true"
                onClick={cancelEdit}
                aria-label="Cancel editing"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors hover:border-neutral-300 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <button
            ref={triggerRef}
            type="button"
            disabled={disabled}
            onClick={enterEdit}
            aria-label={`${label}: ${committedValue || placeholder}. Click to edit.`}
            className={cn(
              "group relative flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
              disabled
                ? "cursor-not-allowed opacity-60"
                : "cursor-text hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70"
            )}
          >
            <motion.span
              layoutId={`inline-frame-${frameId}`}
              transition={spring}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-lg border border-transparent transition-colors group-hover:border-neutral-200 dark:group-hover:border-neutral-800"
            />
            <span
              className={cn(
                "relative z-10 min-w-0 truncate",
                committedValue
                  ? "text-neutral-950 dark:text-white"
                  : "text-neutral-400 dark:text-neutral-500",
                SIZE_CLASSES[size]
              )}
            >
              {committedValue || placeholder}
            </span>

            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                {justSaved ? (
                  <motion.span
                    key="saved"
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                    transition={spring}
                    className="inline-flex text-emerald-600 dark:text-emerald-400"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </motion.span>
                ) : (
                  !disabled && (
                    <motion.span
                      key="pencil"
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 dark:text-neutral-500"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </motion.span>
                  )
                )}
              </AnimatePresence>
            </span>
          </button>
        )}
      </motion.div>

      <div className="min-h-[1rem] px-2.5">
        <AnimatePresence mode="wait" initial={false}>
          {error ? (
            <motion.p
              key="error"
              id={errorId}
              role="alert"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.15 }}
              className="text-xs text-rose-600 dark:text-rose-400"
            >
              {error}
            </motion.p>
          ) : (
            justSaved && (
              <motion.p
                key="saved-status"
                role="status"
                aria-live="polite"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.15 }}
                className="text-xs text-emerald-600 dark:text-emerald-400"
              >
                Saved
              </motion.p>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default InlineEditableField;
