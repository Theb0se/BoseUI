"use client";

import React, { useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export interface PasswordRuleChecklistProps {
  /** Controlled password string. */
  value?: string;
  /** Initial password when uncontrolled. Default: "" */
  defaultValue?: string;
  /** Input label. Default: "New password" */
  label?: string;
  /** Input placeholder. Default: "Enter a password" */
  placeholder?: string;
  /** Custom rule list. */
  rules?: PasswordRule[];
  /** Callback fired on input changes. */
  onValueChange?: (nextValue: string) => void;
  className?: string;
}

const DEFAULT_RULES: PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "number", label: "One number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "One symbol (!@#$%…)", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

const STRENGTH_LABELS = ["Empty", "Weak", "Fair", "Good", "Strong"] as const;

export function PasswordRuleChecklist({
  value: controlledValue,
  defaultValue = "",
  label = "New password",
  placeholder = "Enter a password",
  rules = DEFAULT_RULES,
  onValueChange,
  className,
}: PasswordRuleChecklistProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const inputId = useId();
  const checklistId = useId();

  const [internalValue, setInternalValue] = useState(defaultValue);
  const [visible, setVisible] = useState(false);

  const currentValue = isControlled ? controlledValue : internalValue;

  const results = useMemo(
    () => rules.map((rule) => ({ ...rule, passed: rule.test(currentValue) })),
    [rules, currentValue]
  );

  const passedCount = results.filter((r) => r.passed).length;
  const totalRules = Math.max(1, rules.length);
  const strengthIndex =
    currentValue.length === 0
      ? 0
      : Math.min(4, Math.max(1, Math.round((passedCount / totalRules) * 4)));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  };

  return (
    <div className={cn("w-full max-w-sm space-y-3", className)}>
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
        >
          {label}
        </label>
        <div className="relative flex items-center">
          <input
            id={inputId}
            type={visible ? "text" : "password"}
            value={currentValue}
            onChange={handleChange}
            placeholder={placeholder}
            aria-describedby={checklistId}
            autoComplete="new-password"
            className="h-10 w-full rounded-lg border border-neutral-200 bg-white pl-3 pr-10 text-sm text-neutral-950 placeholder:text-neutral-400 transition-colors focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white dark:focus:ring-white/15"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute right-2 flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-400 dark:hover:text-white"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Segmented strength meter */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-neutral-500 dark:text-neutral-400">Strength</span>
          <span
            aria-live="polite"
            className={cn(
              "font-medium",
              strengthIndex === 4
                ? "text-emerald-600 dark:text-emerald-400"
                : strengthIndex >= 2
                  ? "text-amber-600 dark:text-amber-400"
                  : strengthIndex === 1
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-neutral-400 dark:text-neutral-500"
            )}
          >
            {STRENGTH_LABELS[strengthIndex]}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((segment) => {
            const active = strengthIndex >= segment;
            const barColor =
              strengthIndex === 4
                ? "bg-emerald-500"
                : strengthIndex >= 2
                  ? "bg-amber-500"
                  : "bg-rose-500";
            return (
              <div
                key={segment}
                className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
              >
                <motion.div
                  initial={false}
                  animate={{ scaleX: active ? 1 : 0 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 400, damping: 32 }
                  }
                  style={{ transformOrigin: "0% 50%" }}
                  className={cn("h-full w-full rounded-full", active && barColor)}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Rule checklist */}
      <ul id={checklistId} className="space-y-1.5 pt-1">
        {results.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-2 text-xs transition-colors",
              rule.passed
                ? "text-neutral-900 dark:text-neutral-100"
                : "text-neutral-500 dark:text-neutral-400"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "relative flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                rule.passed
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-neutral-300 bg-transparent dark:border-neutral-700"
              )}
            >
              <AnimatePresence initial={false}>
                {rule.passed && (
                  <motion.span
                    key="check"
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                    transition={{ type: "spring", stiffness: 520, damping: 28 }}
                    className="inline-flex"
                  >
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PasswordRuleChecklist;
