"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  useId,
} from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Transition,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  AlertCircle,
  Clock,
  Loader2,
  Maximize2,
  MessageSquare,
  Minimize2,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ========================================================================== */
/* 1. PUBLIC TYPES & INTERFACES                                               */
/* ========================================================================== */

export type ConversationalQuestionType =
  | "text"
  | "email"
  | "phone"
  | "textarea"
  | "choice"
  | "multiple-choice"
  | "select"
  | "number"
  | "consent";

export type ConversationalAnswerValue = string | number | boolean | string[];

export type ConversationalAnswers = Record<string, ConversationalAnswerValue>;

export interface ConversationalOptionItem {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  icon?: React.ReactNode;
}

export type ConversationalOption = string | ConversationalOptionItem;

export interface ConversationalPhoneCountry {
  code: string;
  label: string;
  dialCode: string;
  placeholder?: string;
}

export interface ConversationalValidationRule {
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp | string;
  message?: string;
  custom?: (
    value: ConversationalAnswerValue | undefined,
    answers: ConversationalAnswers
  ) =>
    | string
    | true
    | null
    | undefined
    | Promise<string | true | null | undefined>;
}

export type ConversationalConditionOperator =
  | "equals"
  | "notEquals"
  | "includes"
  | "notIncludes"
  | "truthy"
  | "falsy"
  | "gt"
  | "lt";

export interface ConversationalConditionRule {
  questionId: string;
  operator?: ConversationalConditionOperator;
  value?: ConversationalAnswerValue;
}

export type ConversationalCondition =
  | ConversationalConditionRule
  | ConversationalConditionRule[]
  | ((answers: ConversationalAnswers) => boolean);

export interface ConversationalQuestion {
  id: string;
  type: ConversationalQuestionType;
  question: string | ((answers: ConversationalAnswers) => string);
  description?: string | ((answers: ConversationalAnswers) => string);
  placeholder?: string;
  required?: boolean;
  defaultValue?: ConversationalAnswerValue;
  options?: ConversationalOption[];
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  defaultCountryCode?: string;
  countries?: ConversationalPhoneCountry[];
  consentLabel?: string;
  autoAdvance?: boolean;
  skipLabel?: string;
  validation?: ConversationalValidationRule;
  when?: ConversationalCondition;
}

export type ConversationalMode = "chat" | "guided";

export type ConversationalLayout = "inline" | "popup" | "fullscreen";

export type ConversationalFullscreenDisplay = "overlay" | "page";

export type ConversationalPopupPosition = "bottom-right" | "bottom-left";

export type ConversationalTheme = "system" | "light" | "dark";

export interface ConversationalClassNames {
  root?: string;
  header?: string;
  progress?: string;
  conversation?: string;
  assistantBubble?: string;
  userBubble?: string;
  inputArea?: string;
  optionCard?: string;
  submitButton?: string;
  successState?: string;
  trigger?: string;
  backdrop?: string;
}

export interface ConversationalContactProps {
  title?: string;
  description?: string;
  questions: ConversationalQuestion[];
  /** Presentation style of questions: persistent thread ("chat") or single-step ("guided"). */
  mode?: ConversationalMode;
  /** Container presentation: embedded card ("inline"), floating widget ("popup"), or "fullscreen". */
  layout?: ConversationalLayout;
  /** For layout="fullscreen": render as a full-viewport modal "overlay" (with trigger/open) or direct "page" canvas. */
  fullscreenDisplay?: ConversationalFullscreenDisplay;
  /** Corner anchor when layout="popup". */
  popupPosition?: ConversationalPopupPosition;
  /** Allow switching between popup and fullscreen from the header control. */
  allowExpand?: boolean;
  /** Render popup/fullscreen overlay inside its nearest positioned parent instead of window portal (useful for previews). */
  contained?: boolean;
  /** Controlled open state for layout="popup" or fullscreen overlay. */
  open?: boolean;
  /** Uncontrolled initial open state for layout="popup" or fullscreen overlay. */
  defaultOpen?: boolean;
  /** Callback fired when popup or fullscreen overlay opens/closes. */
  onOpenChange?: (open: boolean) => void;
  /** Custom launcher element for popup or fullscreen overlay. */
  trigger?: React.ReactNode;
  /** Default launcher button label when trigger is not provided. */
  triggerLabel?: string;
  theme?: ConversationalTheme;
  showProgress?: boolean;
  allowBack?: boolean;
  autoAdvance?: boolean;
  showTimestamp?: boolean;
  avatar?: React.ReactNode;
  statusText?: string;
  showStatus?: boolean;
  estimatedTime?: string;
  submitLabel?: string;
  continueLabel?: string;
  skipLabel?: string;
  successTitle?: string;
  successMessage?: string;
  resetLabel?: string;
  initialAnswers?: ConversationalAnswers;
  onSubmit?: (answers: ConversationalAnswers) => void | Promise<void>;
  onAnswerChange?: (
    questionId: string,
    value: ConversationalAnswerValue,
    answers: ConversationalAnswers
  ) => void;
  onStepChange?: (
    stepIndex: number,
    question: ConversationalQuestion | null,
    visibleQuestions: ConversationalQuestion[]
  ) => void;
  className?: string;
  classNames?: ConversationalClassNames;
}

/* ========================================================================== */
/* 2. CONSTANTS & PURE HELPERS                                                */
/* ========================================================================== */

export const DEFAULT_PHONE_COUNTRIES: ConversationalPhoneCountry[] = [
  { code: "US", label: "United States", dialCode: "+1", placeholder: "(415) 555-0199" },
  { code: "GB", label: "United Kingdom", dialCode: "+44", placeholder: "7700 900077" },
  { code: "IN", label: "India", dialCode: "+91", placeholder: "98765 43210" },
  { code: "CA", label: "Canada", dialCode: "+1", placeholder: "(416) 555-0142" },
  { code: "DE", label: "Germany", dialCode: "+49", placeholder: "1512 3456789" },
  { code: "FR", label: "France", dialCode: "+33", placeholder: "6 12 34 56 78" },
  { code: "AU", label: "Australia", dialCode: "+61", placeholder: "412 345 678" },
  { code: "SG", label: "Singapore", dialCode: "+65", placeholder: "8123 4567" },
  { code: "JP", label: "Japan", dialCode: "+81", placeholder: "90 1234 5678" },
  { code: "AE", label: "UAE", dialCode: "+971", placeholder: "50 123 4567" },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.75,
};

const SPRING_GENTLE: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 28,
  mass: 0.85,
};

function normalizeOption(opt: ConversationalOption): ConversationalOptionItem {
  if (typeof opt === "string") {
    return { value: opt, label: opt };
  }
  return opt;
}

function resolveText(
  source: string | ((answers: ConversationalAnswers) => string) | undefined,
  answers: ConversationalAnswers
): string {
  if (!source) return "";
  if (typeof source === "function") {
    return source(answers);
  }
  return source.replace(/\{([a-zA-Z0-9_-]+)\}/g, (_match, key: string) => {
    const val = answers[key];
    if (val === undefined || val === null) return "";
    if (Array.isArray(val)) return val.join(", ");
    if (typeof val === "boolean") return val ? "Yes" : "No";
    return String(val).trim();
  });
}

function evaluateSingleCondition(
  rule: ConversationalConditionRule,
  answers: ConversationalAnswers
): boolean {
  const actual = answers[rule.questionId];
  const op = rule.operator ?? "equals";
  const target = rule.value;

  switch (op) {
    case "equals":
      if (Array.isArray(actual)) {
        return Array.isArray(target)
          ? actual.length === target.length &&
              actual.every((v, idx) => v === target[idx])
          : actual.includes(String(target));
      }
      return actual === target;
    case "notEquals":
      if (Array.isArray(actual)) {
        return !actual.includes(String(target));
      }
      return actual !== target;
    case "includes":
      if (Array.isArray(actual)) {
        return actual.includes(String(target));
      }
      return typeof actual === "string" && typeof target === "string"
        ? actual.toLowerCase().includes(target.toLowerCase())
        : false;
    case "notIncludes":
      if (Array.isArray(actual)) {
        return !actual.includes(String(target));
      }
      return typeof actual === "string" && typeof target === "string"
        ? !actual.toLowerCase().includes(target.toLowerCase())
        : true;
    case "truthy":
      if (Array.isArray(actual)) return actual.length > 0;
      if (typeof actual === "string") return actual.trim().length > 0;
      return Boolean(actual);
    case "falsy":
      if (Array.isArray(actual)) return actual.length === 0;
      if (typeof actual === "string") return actual.trim().length === 0;
      return !actual;
    case "gt":
      return typeof actual === "number" && typeof target === "number"
        ? actual > target
        : Number(actual) > Number(target);
    case "lt":
      return typeof actual === "number" && typeof target === "number"
        ? actual < target
        : Number(actual) < Number(target);
    default:
      return true;
  }
}

export function evaluateCondition(
  condition: ConversationalCondition | undefined,
  answers: ConversationalAnswers
): boolean {
  if (!condition) return true;
  if (typeof condition === "function") {
    try {
      return Boolean(condition(answers));
    } catch {
      return false;
    }
  }
  if (Array.isArray(condition)) {
    return condition.every((rule) => evaluateSingleCondition(rule, answers));
  }
  return evaluateSingleCondition(condition, answers);
}

function getVisibleQuestions(
  questions: ConversationalQuestion[],
  answers: ConversationalAnswers
): ConversationalQuestion[] {
  const scopedAnswers: ConversationalAnswers = { ...answers };
  const visible: ConversationalQuestion[] = [];
  const hiddenIds = new Set<string>();

  for (const q of questions) {
    for (const hid of hiddenIds) {
      delete scopedAnswers[hid];
    }
    if (evaluateCondition(q.when, scopedAnswers)) {
      visible.push(q);
    } else {
      hiddenIds.add(q.id);
    }
  }

  return visible;
}

function isValueEmpty(
  value: ConversationalAnswerValue | undefined,
  type: ConversationalQuestionType
): boolean {
  if (value === undefined || value === null) return true;
  if (type === "consent") return value !== true;
  if (type === "multiple-choice") {
    return !Array.isArray(value) || value.length === 0;
  }
  if (type === "number") {
    if (typeof value === "number") return Number.isNaN(value);
    return String(value).trim().length === 0;
  }
  return String(value).trim().length === 0;
}

function parsePhoneValue(
  raw: ConversationalAnswerValue | undefined,
  countries: ConversationalPhoneCountry[],
  defaultCountryCode?: string
): { dialCode: string; localNumber: string } {
  const fallbackCountry =
    countries.find((c) => c.code === defaultCountryCode) ?? countries[0];
  const fallbackDial = fallbackCountry?.dialCode ?? "+1";

  if (typeof raw !== "string" || !raw.trim()) {
    return { dialCode: fallbackDial, localNumber: "" };
  }

  const trimmed = raw.trim();
  const sortedByDialLength = [...countries].sort(
    (a, b) => b.dialCode.length - a.dialCode.length
  );
  const matched = sortedByDialLength.find((c) =>
    trimmed.startsWith(c.dialCode)
  );
  if (matched) {
    return {
      dialCode: matched.dialCode,
      localNumber: trimmed.slice(matched.dialCode.length).trim(),
    };
  }
  return { dialCode: fallbackDial, localNumber: trimmed };
}

function formatAnswerForDisplay(
  question: ConversationalQuestion,
  value: ConversationalAnswerValue | undefined,
  wasSkipped: boolean
): string {
  if (wasSkipped || isValueEmpty(value, question.type)) {
    return "Skipped";
  }

  if (question.type === "consent") {
    return value === true ? "Accepted" : "Declined";
  }

  const normalizedOptions = (question.options ?? []).map(normalizeOption);

  if (question.type === "multiple-choice" && Array.isArray(value)) {
    return value
      .map(
        (v) =>
          normalizedOptions.find((opt) => opt.value === v)?.label ?? String(v)
      )
      .join(", ");
  }

  if (
    (question.type === "choice" || question.type === "select") &&
    typeof value === "string"
  ) {
    return normalizedOptions.find((opt) => opt.value === value)?.label ?? value;
  }

  return String(value);
}

async function validateQuestionAnswer(
  question: ConversationalQuestion,
  value: ConversationalAnswerValue | undefined,
  answers: ConversationalAnswers
): Promise<string | null> {
  const rules = question.validation;
  const empty = isValueEmpty(value, question.type);

  if (question.required && empty) {
    if (rules?.message) return rules.message;
    if (question.type === "consent") {
      return "Please confirm to continue.";
    }
    if (
      question.type === "choice" ||
      question.type === "multiple-choice" ||
      question.type === "select"
    ) {
      return "Please select an option to continue.";
    }
    return "This field is required.";
  }

  if (empty) {
    return null;
  }

  if (question.type === "email") {
    const emailStr = String(value).trim();
    if (!EMAIL_REGEX.test(emailStr)) {
      return rules?.message || "Please enter a valid email address.";
    }
  }

  if (question.type === "phone") {
    const countries = question.countries ?? DEFAULT_PHONE_COUNTRIES;
    const { localNumber } = parsePhoneValue(
      value,
      countries,
      question.defaultCountryCode
    );
    const digitsOnly = localNumber.replace(/\D/g, "");
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      return rules?.message || "Please enter a valid phone number.";
    }
  }

  if (question.type === "number") {
    const num = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(num)) {
      return rules?.message || "Please enter a valid number.";
    }
    const min = rules?.min ?? question.min;
    const max = rules?.max ?? question.max;
    if (min !== undefined && num < min) {
      return rules?.message || `Value must be at least ${min}.`;
    }
    if (max !== undefined && num > max) {
      return rules?.message || `Value must be at most ${max}.`;
    }
  }

  if (typeof value === "string") {
    const len = value.trim().length;
    if (rules?.minLength !== undefined && len < rules.minLength) {
      return (
        rules.message ||
        `Please enter at least ${rules.minLength} characters.`
      );
    }
    if (rules?.maxLength !== undefined && len > rules.maxLength) {
      return (
        rules.message ||
        `Please keep your response under ${rules.maxLength} characters.`
      );
    }
    if (rules?.pattern) {
      const regex =
        typeof rules.pattern === "string"
          ? new RegExp(rules.pattern)
          : rules.pattern;
      if (!regex.test(value.trim())) {
        return rules.message || "Please match the requested format.";
      }
    }
  }

  if (question.type === "multiple-choice" && Array.isArray(value)) {
    if (rules?.min !== undefined && value.length < rules.min) {
      return (
        rules.message || `Please select at least ${rules.min} option(s).`
      );
    }
    if (rules?.max !== undefined && value.length > rules.max) {
      return (
        rules.message || `Please select at most ${rules.max} option(s).`
      );
    }
  }

  if (rules?.custom) {
    const result = await rules.custom(value, answers);
    if (typeof result === "string" && result.trim().length > 0) {
      return result;
    }
  }

  return null;
}

function formatTimeLabel(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/* ========================================================================== */
/* 3. THEME TOKENS                                                            */
/* ========================================================================== */

interface ThemeStyles {
  root: string;
  popupShadow: string;
  fullscreenSurface: string;
  backdrop: string;
  header: string;
  headerBorder: string;
  avatarWrap: string;
  miniAvatar: string;
  title: string;
  description: string;
  metaPill: string;
  progressTrack: string;
  progressFill: string;
  conversation: string;
  assistantBubble: string;
  assistantDesc: string;
  userBubble: string;
  userBubbleSkipped: string;
  timestamp: string;
  inputArea: string;
  inputSurface: string;
  inputText: string;
  optionCard: string;
  optionCardSelected: string;
  optionIndicator: string;
  optionIndicatorSelected: string;
  primaryButton: string;
  secondaryButton: string;
  ghostButton: string;
  launcherButton: string;
  focusRing: string;
  errorText: string;
  errorBanner: string;
  successIconWrap: string;
  summaryCard: string;
  dropdownMenu: string;
  hintText: string;
}

function getThemeStyles(theme: ConversationalTheme): ThemeStyles {
  if (theme === "light") {
    return {
      root: "border-neutral-200/90 bg-white text-neutral-900",
      popupShadow: "shadow-[0_20px_50px_-12px_rgba(0,0,0,0.14)]",
      fullscreenSurface: "bg-[#FAFAFA] text-neutral-900",
      backdrop: "bg-neutral-950/35 backdrop-blur-xs",
      header: "bg-white",
      headerBorder: "border-neutral-200/80",
      avatarWrap: "border-neutral-200 bg-neutral-100 text-neutral-900",
      miniAvatar: "border-neutral-200 bg-neutral-50 text-neutral-700",
      title: "text-neutral-950",
      description: "text-neutral-500",
      metaPill: "border-neutral-200 bg-neutral-50 text-neutral-600",
      progressTrack: "bg-neutral-100",
      progressFill: "bg-neutral-900",
      conversation: "bg-neutral-50/75",
      assistantBubble:
        "border-neutral-200/90 bg-white text-neutral-900 shadow-2xs",
      assistantDesc: "text-neutral-500",
      userBubble: "bg-neutral-900 text-white shadow-2xs",
      userBubbleSkipped:
        "border border-dashed border-neutral-300 bg-neutral-100 text-neutral-500",
      timestamp: "text-neutral-400",
      inputArea: "border-neutral-200/80 bg-white",
      inputSurface:
        "border-neutral-200 bg-neutral-50/70 hover:border-neutral-300 focus-within:border-neutral-900 focus-within:bg-white focus-within:ring-2 focus-within:ring-neutral-900/10",
      inputText: "text-neutral-900 placeholder:text-neutral-400",
      optionCard:
        "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300 hover:bg-neutral-50/90",
      optionCardSelected:
        "border-neutral-900 bg-neutral-900/[0.04] text-neutral-950 ring-1 ring-neutral-900",
      optionIndicator: "border-neutral-300 bg-white text-transparent",
      optionIndicatorSelected: "border-neutral-900 bg-neutral-900 text-white",
      primaryButton:
        "bg-neutral-900 text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400",
      secondaryButton:
        "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950",
      ghostButton: "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900",
      launcherButton:
        "border-neutral-900/10 bg-neutral-900 text-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.28)] hover:bg-neutral-800",
      focusRing:
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/35 focus-visible:ring-offset-1",
      errorText: "text-red-600",
      errorBanner: "border-red-200 bg-red-50/90 text-red-700",
      successIconWrap: "border-emerald-200 bg-emerald-50 text-emerald-600",
      summaryCard: "border-neutral-200/80 bg-white",
      dropdownMenu: "border-neutral-200 bg-white shadow-lg",
      hintText: "text-neutral-400",
    };
  }

  if (theme === "dark") {
    return {
      root: "border-neutral-800 bg-[#0A0A0A] text-neutral-100",
      popupShadow: "shadow-[0_24px_64px_-15px_rgba(0,0,0,0.75)]",
      fullscreenSurface: "bg-[#070708] text-neutral-100",
      backdrop: "bg-black/70 backdrop-blur-xs",
      header: "bg-[#0A0A0A]",
      headerBorder: "border-neutral-800/90",
      avatarWrap: "border-neutral-800 bg-neutral-900 text-neutral-100",
      miniAvatar: "border-neutral-800 bg-neutral-900 text-neutral-300",
      title: "text-white",
      description: "text-neutral-400",
      metaPill: "border-neutral-800 bg-neutral-900 text-neutral-400",
      progressTrack: "bg-neutral-900",
      progressFill: "bg-white",
      conversation: "bg-neutral-950/85",
      assistantBubble:
        "border-neutral-800/90 bg-neutral-900/90 text-neutral-100 shadow-2xs",
      assistantDesc: "text-neutral-400",
      userBubble: "bg-neutral-100 text-neutral-950 shadow-2xs",
      userBubbleSkipped:
        "border border-dashed border-neutral-800 bg-neutral-900/50 text-neutral-500",
      timestamp: "text-neutral-500",
      inputArea: "border-neutral-800/90 bg-[#0A0A0A]",
      inputSurface:
        "border-neutral-800 bg-neutral-900/70 hover:border-neutral-700 focus-within:border-neutral-300 focus-within:bg-neutral-900 focus-within:ring-2 focus-within:ring-white/10",
      inputText: "text-neutral-100 placeholder:text-neutral-500",
      optionCard:
        "border-neutral-800 bg-neutral-900/70 text-neutral-200 hover:border-neutral-700 hover:bg-neutral-900",
      optionCardSelected:
        "border-white bg-white/[0.06] text-white ring-1 ring-white",
      optionIndicator: "border-neutral-700 bg-neutral-950 text-transparent",
      optionIndicatorSelected: "border-white bg-white text-neutral-950",
      primaryButton:
        "bg-white text-neutral-950 hover:bg-neutral-200 disabled:bg-neutral-800 disabled:text-neutral-500",
      secondaryButton:
        "border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-800 hover:text-white",
      ghostButton: "text-neutral-400 hover:bg-neutral-900 hover:text-white",
      launcherButton:
        "border-white/15 bg-white text-neutral-950 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.65)] hover:bg-neutral-200",
      focusRing:
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-1",
      errorText: "text-red-400",
      errorBanner: "border-red-900/70 bg-red-950/60 text-red-300",
      successIconWrap: "border-emerald-800/70 bg-emerald-950/60 text-emerald-400",
      summaryCard: "border-neutral-800/90 bg-neutral-900/60",
      dropdownMenu: "border-neutral-800 bg-neutral-950 shadow-2xl",
      hintText: "text-neutral-500",
    };
  }

  return {
    root: "border-neutral-200/90 bg-white text-neutral-900 dark:border-neutral-800 dark:bg-[#0A0A0A] dark:text-neutral-100",
    popupShadow:
      "shadow-[0_20px_50px_-12px_rgba(0,0,0,0.14)] dark:shadow-[0_24px_64px_-15px_rgba(0,0,0,0.75)]",
    fullscreenSurface:
      "bg-[#FAFAFA] text-neutral-900 dark:bg-[#070708] dark:text-neutral-100",
    backdrop: "bg-neutral-950/35 backdrop-blur-xs dark:bg-black/70",
    header: "bg-white dark:bg-[#0A0A0A]",
    headerBorder: "border-neutral-200/80 dark:border-neutral-800/90",
    avatarWrap:
      "border-neutral-200 bg-neutral-100 text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100",
    miniAvatar:
      "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
    title: "text-neutral-950 dark:text-white",
    description: "text-neutral-500 dark:text-neutral-400",
    metaPill:
      "border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400",
    progressTrack: "bg-neutral-100 dark:bg-neutral-900",
    progressFill: "bg-neutral-900 dark:bg-white",
    conversation: "bg-neutral-50/75 dark:bg-neutral-950/85",
    assistantBubble:
      "border-neutral-200/90 bg-white text-neutral-900 shadow-2xs dark:border-neutral-800/90 dark:bg-neutral-900/90 dark:text-neutral-100",
    assistantDesc: "text-neutral-500 dark:text-neutral-400",
    userBubble:
      "bg-neutral-900 text-white shadow-2xs dark:bg-neutral-100 dark:text-neutral-950",
    userBubbleSkipped:
      "border border-dashed border-neutral-300 bg-neutral-100 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-neutral-500",
    timestamp: "text-neutral-400 dark:text-neutral-500",
    inputArea:
      "border-neutral-200/80 bg-white dark:border-neutral-800/90 dark:bg-[#0A0A0A]",
    inputSurface:
      "border-neutral-200 bg-neutral-50/70 hover:border-neutral-300 focus-within:border-neutral-900 focus-within:bg-white focus-within:ring-2 focus-within:ring-neutral-900/10 dark:border-neutral-800 dark:bg-neutral-900/70 dark:hover:border-neutral-700 dark:focus-within:border-neutral-300 dark:focus-within:bg-neutral-900 dark:focus-within:ring-white/10",
    inputText:
      "text-neutral-900 placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500",
    optionCard:
      "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300 hover:bg-neutral-50/90 dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-900",
    optionCardSelected:
      "border-neutral-900 bg-neutral-900/[0.04] text-neutral-950 ring-1 ring-neutral-900 dark:border-white dark:bg-white/[0.06] dark:text-white dark:ring-white",
    optionIndicator:
      "border-neutral-300 bg-white text-transparent dark:border-neutral-700 dark:bg-neutral-950",
    optionIndicatorSelected:
      "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950",
    primaryButton:
      "bg-neutral-900 text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 dark:disabled:bg-neutral-800 dark:disabled:text-neutral-500",
    secondaryButton:
      "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white",
    ghostButton:
      "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white",
    launcherButton:
      "border-neutral-900/10 bg-neutral-900 text-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.28)] hover:bg-neutral-800 dark:border-white/15 dark:bg-white dark:text-neutral-950 dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.65)] dark:hover:bg-neutral-200",
    focusRing:
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/35 focus-visible:ring-offset-1 dark:focus-visible:ring-white/40",
    errorText: "text-red-600 dark:text-red-400",
    errorBanner:
      "border-red-200 bg-red-50/90 text-red-700 dark:border-red-900/70 dark:bg-red-950/60 dark:text-red-300",
    successIconWrap:
      "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-400",
    summaryCard:
      "border-neutral-200/80 bg-white dark:border-neutral-800/90 dark:bg-neutral-900/60",
    dropdownMenu:
      "border-neutral-200 bg-white shadow-lg dark:border-neutral-800 dark:bg-neutral-950 dark:shadow-2xl",
    hintText: "text-neutral-400 dark:text-neutral-500",
  };
}

/* ========================================================================== */
/* 4. INTERNAL SUBCOMPONENTS                                                  */
/* ========================================================================== */

interface ConversationHeaderProps {
  title?: string;
  description?: string;
  titleId: string;
  avatar?: React.ReactNode;
  statusText?: string;
  showStatus?: boolean;
  estimatedTime?: string;
  showProgress: boolean;
  currentStepNumber: number;
  totalSteps: number;
  progressPercent: number;
  isFullscreenLayout: boolean;
  isCompactWidth?: boolean;
  contained?: boolean;
  canExpand?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  canClose?: boolean;
  onClose?: () => void;
  styles: ThemeStyles;
  shouldReduceMotion: boolean;
  headerClassName?: string;
  progressClassName?: string;
}

function ConversationHeader({
  title,
  description,
  titleId,
  avatar,
  statusText,
  showStatus,
  estimatedTime,
  showProgress,
  currentStepNumber,
  totalSteps,
  progressPercent,
  isFullscreenLayout,
  isCompactWidth,
  contained,
  canExpand,
  isExpanded,
  onToggleExpand,
  canClose,
  onClose,
  styles,
  shouldReduceMotion,
  headerClassName,
  progressClassName,
}: ConversationHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const [isNarrowContainer, setIsNarrowContainer] = useState(false);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const updateWidth = (width: number) => {
      if (width > 0) {
        setIsNarrowContainer(width < 460);
      }
    };

    updateWidth(el.getBoundingClientRect().width);

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        updateWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const hasStatus = Boolean(showStatus || statusText);
  const hasAvatar = avatar !== null;
  const useCompactHeader = Boolean(isCompactWidth || isNarrowContainer);

  const hasTopMeta = Boolean(
    title ||
      description ||
      avatar ||
      hasStatus ||
      estimatedTime ||
      canExpand ||
      canClose
  );

  if (!hasTopMeta && !showProgress) return null;

  const statusPill = hasStatus ? (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium",
        styles.metaPill
      )}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-emerald-500"
      />
      <span>{statusText || "Online"}</span>
    </span>
  ) : null;

  const timePill = estimatedTime ? (
    <div
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] sm:py-1",
        styles.metaPill
      )}
    >
      <Clock className="h-3 w-3 opacity-70" />
      <span>{estimatedTime}</span>
    </div>
  ) : null;

  return (
    <header
      ref={headerRef}
      className={cn(
        "relative z-10 shrink-0 border-b",
        isFullscreenLayout
          ? cn(
              "px-4 py-3.5 sm:px-8 sm:py-4",
              !contained && "pt-[max(0.875rem,env(safe-area-inset-top))]"
            )
          : "px-4 py-3.5 sm:px-5 sm:py-4",
        styles.header,
        styles.headerBorder,
        headerClassName
      )}
    >
      <div className={cn(isFullscreenLayout && "mx-auto w-full max-w-2xl")}>
        {hasTopMeta && (
          <div>
            <div className="flex items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                {avatar !== undefined ? (
                  avatar ? (
                    <div
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border",
                        styles.avatarWrap
                      )}
                    >
                      {avatar}
                    </div>
                  ) : null
                ) : (
                  <div
                    aria-hidden="true"
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
                      styles.avatarWrap
                    )}
                  >
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {title && (
                      <h2
                        id={titleId}
                        className={cn(
                          "text-pretty text-sm font-semibold leading-snug tracking-tight sm:text-[15px]",
                          styles.title
                        )}
                      >
                        {title}
                      </h2>
                    )}
                    {!useCompactHeader && statusPill}
                  </div>
                </div>
              </div>

              {(canExpand || canClose || (!useCompactHeader && timePill)) && (
                <div className="flex shrink-0 items-center gap-1">
                  {!useCompactHeader && (
                    <div className="hidden sm:inline-flex">{timePill}</div>
                  )}

                  {canExpand && onToggleExpand && (
                    <button
                      type="button"
                      onClick={onToggleExpand}
                      aria-label={isExpanded ? "Exit full screen" : "Expand to full screen"}
                      title={isExpanded ? "Exit full screen" : "Expand to full screen"}
                      className={cn(
                        "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors sm:h-8 sm:w-8",
                        styles.ghostButton,
                        styles.focusRing
                      )}
                    >
                      {isExpanded ? (
                        <Minimize2 className="h-4 w-4" />
                      ) : (
                        <Maximize2 className="h-4 w-4" />
                      )}
                    </button>
                  )}

                  {canClose && onClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close contact form"
                      title="Close (Esc)"
                      className={cn(
                        "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors sm:h-8 sm:w-8",
                        styles.ghostButton,
                        styles.focusRing
                      )}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {useCompactHeader && (statusPill || timePill) && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {statusPill}
                {timePill}
              </div>
            )}

            {description && (
              <p
                className={cn(
                  "mt-2 text-pretty text-xs leading-relaxed",
                  !useCompactHeader && (hasAvatar ? "sm:mt-1 sm:pl-12" : "sm:mt-1"),
                  styles.description
                )}
              >
                {description}
              </p>
            )}
          </div>
        )}

        {showProgress && totalSteps > 0 && (
          <div
            className={cn(hasTopMeta ? "mt-3.5" : "", "space-y-1.5", progressClassName)}
          >
            <div className="flex items-center justify-between text-[11px] font-medium tabular-nums">
              <span className={styles.description}>
                Step {currentStepNumber} of {totalSteps}
              </span>
              <span className={cn("font-mono", styles.description)}>
                {Math.round(progressPercent)}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Form progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progressPercent)}
              className={cn(
                "h-1 w-full overflow-hidden rounded-full",
                styles.progressTrack
              )}
            >
              <motion.div
                initial={false}
                animate={{
                  scaleX: Math.min(1, Math.max(0, progressPercent / 100)),
                }}
                transition={shouldReduceMotion ? { duration: 0 } : SPRING_GENTLE}
                className={cn("h-full w-full origin-left rounded-full", styles.progressFill)}
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

interface SelectControlProps {
  id: string;
  options: ConversationalOptionItem[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  styles: ThemeStyles;
  shouldReduceMotion: boolean;
}

function SelectControl({
  id,
  options,
  value,
  onChange,
  placeholder = "Select an option...",
  disabled,
  invalid,
  describedBy,
  styles,
  shouldReduceMotion,
}: SelectControlProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = `${id}-listbox`;

  const selectedOption = options.find((o) => o.value === value);
  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.description && o.description.toLowerCase().includes(q))
    );
  }, [options, searchQuery]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  useEffect(() => {
    setHighlightedIdx(0);
  }, [searchQuery, open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredOptions[highlightedIdx];
      if (target) {
        onChange(target.value);
        setOpen(false);
        setSearchQuery("");
      }
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-describedby={describedBy}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={cn(
          "flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-base transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm",
          styles.inputSurface,
          styles.focusRing,
          invalid && "border-red-500 ring-1 ring-red-500/30"
        )}
      >
        <span
          className={cn(
            "truncate",
            selectedOption ? styles.title : styles.hintText
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 transition-transform duration-150",
            styles.description,
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -4, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.98 }
            }
            transition={{ duration: shouldReduceMotion ? 0 : 0.12 }}
            className={cn(
              "mt-1.5 w-full overflow-hidden rounded-xl border",
              styles.dropdownMenu
            )}
          >
            {options.length > 6 && (
              <div
                className={cn(
                  "flex items-center gap-2 border-b px-3 py-2",
                  styles.headerBorder
                )}
              >
                <Search className={cn("h-3.5 w-3.5 shrink-0", styles.hintText)} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Filter options..."
                  aria-label="Filter options"
                  autoFocus
                  className={cn(
                    "w-full bg-transparent text-base outline-none focus:outline-none focus-visible:outline-none sm:text-xs",
                    styles.inputText
                  )}
                />
              </div>
            )}

            <ul
              id={listboxId}
              role="listbox"
              aria-label="Options"
              className="max-h-52 overflow-y-auto p-1.5"
            >
              {filteredOptions.length === 0 ? (
                <li className={cn("px-3 py-4 text-center text-xs", styles.hintText)}>
                  No matching options
                </li>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = opt.value === value;
                  const isHighlighted = idx === highlightedIdx;
                  return (
                    <li
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setSearchQuery("");
                      }}
                      className={cn(
                        "flex min-h-[40px] cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                        isSelected
                          ? styles.optionCardSelected
                          : isHighlighted
                            ? styles.ghostButton
                            : styles.title
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{opt.label}</div>
                        {opt.description && (
                          <div className={cn("truncate text-xs", styles.description)}>
                            {opt.description}
                          </div>
                        )}
                      </div>
                      {isSelected && <Check className="h-4 w-4 shrink-0" />}
                    </li>
                  );
                })
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface QuestionInputProps {
  question: ConversationalQuestion;
  inputId: string;
  labelId: string;
  errorId: string;
  value: ConversationalAnswerValue | undefined;
  error: string | null;
  disabled: boolean;
  onChange: (value: ConversationalAnswerValue) => void;
  onCommit: (overrideValue?: ConversationalAnswerValue) => void;
  autoAdvanceChoice: boolean;
  compactWidth?: boolean;
  styles: ThemeStyles;
  shouldReduceMotion: boolean;
  optionCardClassName?: string;
}

function QuestionInput({
  question,
  inputId,
  labelId,
  errorId,
  value,
  error,
  disabled,
  onChange,
  onCommit,
  autoAdvanceChoice,
  compactWidth = false,
  styles,
  shouldReduceMotion,
  optionCardClassName,
}: QuestionInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const target = inputRef.current ?? textareaRef.current;
      if (target && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [question.id]);

  const invalid = Boolean(error);
  const describedBy = invalid ? errorId : undefined;
  const normalizedOptions = useMemo(
    () => (question.options ?? []).map(normalizeOption),
    [question.options]
  );

  if (question.type === "textarea") {
    const strVal = typeof value === "string" ? value : "";
    return (
      <div className="space-y-1.5">
        <div
          className={cn(
            "rounded-xl border px-3.5 py-2.5 transition-all",
            styles.inputSurface,
            invalid && "border-red-500 ring-1 ring-red-500/30"
          )}
        >
          <textarea
            ref={textareaRef}
            id={inputId}
            rows={question.rows ?? 3}
            disabled={disabled}
            value={strVal}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            placeholder={question.placeholder || "Type your response..."}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onCommit();
              }
            }}
            className={cn(
              "w-full resize-none bg-transparent text-base leading-relaxed outline-none focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed sm:text-sm",
              styles.inputText
            )}
          />
        </div>
        <div className={cn("flex items-center justify-between text-[11px]", styles.hintText)}>
          <span>Press Enter to continue · Shift + Enter for new line</span>
          {question.validation?.maxLength && (
            <span className="font-mono tabular-nums">
              {strVal.length}/{question.validation.maxLength}
            </span>
          )}
        </div>
      </div>
    );
  }

  if (question.type === "phone") {
    const countries = question.countries ?? DEFAULT_PHONE_COUNTRIES;
    const { dialCode, localNumber } = parsePhoneValue(
      value,
      countries,
      question.defaultCountryCode
    );
    const activeCountry =
      countries.find((c) => c.dialCode === dialCode) ?? countries[0];

    const updatePhone = (nextDial: string, nextLocal: string) => {
      const cleanedLocal = nextLocal.trimStart();
      onChange(cleanedLocal ? `${nextDial} ${cleanedLocal}` : "");
    };

    return (
      <div
        className={cn(
          "flex w-full items-center overflow-hidden rounded-xl border transition-all",
          styles.inputSurface,
          invalid && "border-red-500 ring-1 ring-red-500/30"
        )}
      >
        <label htmlFor={`${inputId}-country`} className="sr-only">
          Country code
        </label>
        <select
          id={`${inputId}-country`}
          disabled={disabled}
          value={dialCode}
          onChange={(e) => updatePhone(e.target.value, localNumber)}
          className={cn(
            "h-11 shrink-0 cursor-pointer border-r bg-transparent px-2.5 font-mono text-base font-medium outline-none focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed sm:px-3 sm:text-xs",
            styles.headerBorder,
            styles.title
          )}
        >
          {countries.map((c) => (
            <option
              key={`${c.code}-${c.dialCode}`}
              value={c.dialCode}
              className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100"
            >
              {c.code} ({c.dialCode})
            </option>
          ))}
        </select>
        <input
          ref={inputRef}
          id={inputId}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          disabled={disabled}
          value={localNumber}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          placeholder={
            question.placeholder || activeCountry?.placeholder || "555 019 2834"
          }
          onChange={(e) => updatePhone(dialCode, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onCommit();
            }
          }}
          className={cn(
            "h-11 min-w-0 flex-1 bg-transparent px-3.5 text-base outline-none focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed sm:text-sm",
            styles.inputText
          )}
        />
      </div>
    );
  }

  if (question.type === "number") {
    const rawStr =
      value === undefined || value === null ? "" : String(value);
    const minVal = question.validation?.min ?? question.min;
    const maxVal = question.validation?.max ?? question.max;
    const stepVal = question.step ?? 1;

    const adjustNumber = (delta: number) => {
      const current = rawStr === "" ? (minVal ?? 0) : Number(rawStr);
      if (Number.isNaN(current)) return;
      let next = current + delta;
      if (minVal !== undefined) next = Math.max(minVal, next);
      if (maxVal !== undefined) next = Math.min(maxVal, next);
      onChange(next);
    };

    return (
      <div
        className={cn(
          "flex w-full items-center overflow-hidden rounded-xl border transition-all",
          styles.inputSurface,
          invalid && "border-red-500 ring-1 ring-red-500/30"
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="number"
          inputMode="decimal"
          min={minVal}
          max={maxVal}
          step={stepVal}
          disabled={disabled}
          value={rawStr}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          placeholder={question.placeholder || "Enter a number..."}
          onChange={(e) => {
            const v = e.target.value;
            onChange(v === "" ? "" : Number(v));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onCommit();
            }
          }}
          className={cn(
            "h-11 min-w-0 flex-1 bg-transparent px-3.5 font-mono text-base tabular-nums outline-none focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none sm:text-sm",
            styles.inputText
          )}
        />
        <div
          className={cn(
            "flex shrink-0 items-center border-l",
            styles.headerBorder
          )}
        >
          <button
            type="button"
            disabled={disabled}
            onClick={() => adjustNumber(-stepVal)}
            aria-label="Decrease value"
            className={cn(
              "flex h-11 w-11 cursor-pointer items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-500/40",
              styles.ghostButton
            )}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => adjustNumber(stepVal)}
            aria-label="Increase value"
            className={cn(
              "flex h-11 w-11 cursor-pointer items-center justify-center border-l transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-500/40",
              styles.headerBorder,
              styles.ghostButton
            )}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (question.type === "choice") {
    const selected = typeof value === "string" ? value : "";
    const shouldAutoAdvance = question.autoAdvance ?? autoAdvanceChoice;

    return (
      <div
        id={inputId}
        role="radiogroup"
        aria-labelledby={labelId}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(
          "grid grid-cols-1 gap-2",
          !compactWidth && "sm:grid-cols-2"
        )}
      >
        {normalizedOptions.map((opt) => {
          const isSelected = selected === opt.value;
          return (
            <motion.button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              whileHover={shouldReduceMotion || disabled ? undefined : { y: -1 }}
              whileTap={shouldReduceMotion || disabled ? undefined : { scale: 0.985 }}
              transition={SPRING_SNAPPY}
              onClick={() => {
                onChange(opt.value);
                if (shouldAutoAdvance) {
                  onCommit(opt.value);
                }
              }}
              className={cn(
                "group flex min-h-[48px] w-full cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                isSelected ? styles.optionCardSelected : styles.optionCard,
                styles.focusRing,
                optionCardClassName
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                  isSelected
                    ? styles.optionIndicatorSelected
                    : styles.optionIndicator
                )}
              >
                {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                    <span>{opt.label}</span>
                  </span>
                  {opt.badge && (
                    <span
                      className={cn(
                        "rounded-md border px-1.5 py-0.5 font-mono text-[10px]",
                        styles.metaPill
                      )}
                    >
                      {opt.badge}
                    </span>
                  )}
                </span>
                {opt.description && (
                  <span
                    className={cn(
                      "mt-0.5 block text-xs leading-snug",
                      styles.description
                    )}
                  >
                    {opt.description}
                  </span>
                )}
              </span>
            </motion.button>
          );
        })}
      </div>
    );
  }

  if (question.type === "multiple-choice") {
    const selectedList = Array.isArray(value) ? value : [];

    const toggleOption = (optVal: string) => {
      if (selectedList.includes(optVal)) {
        onChange(selectedList.filter((v) => v !== optVal));
      } else {
        onChange([...selectedList, optVal]);
      }
    };

    return (
      <div className="space-y-2">
        <div
          id={inputId}
          role="group"
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          className={cn(
            "grid grid-cols-1 gap-2",
            !compactWidth && "sm:grid-cols-2"
          )}
        >
          {normalizedOptions.map((opt) => {
            const isSelected = selectedList.includes(opt.value);
            return (
              <motion.button
                key={opt.value}
                type="button"
                aria-pressed={isSelected}
                disabled={disabled}
                whileHover={shouldReduceMotion || disabled ? undefined : { y: -1 }}
                whileTap={shouldReduceMotion || disabled ? undefined : { scale: 0.985 }}
                transition={SPRING_SNAPPY}
                onClick={() => toggleOption(opt.value)}
                className={cn(
                  "group flex min-h-[48px] w-full cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  isSelected ? styles.optionCardSelected : styles.optionCard,
                  styles.focusRing,
                  optionCardClassName
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors",
                    isSelected
                      ? styles.optionIndicatorSelected
                      : styles.optionIndicator
                  )}
                >
                  {isSelected && <Check className="h-3 w-3 stroke-[2.75]" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                    <span>{opt.label}</span>
                  </span>
                  {opt.description && (
                    <span
                      className={cn(
                        "mt-0.5 block text-xs leading-snug",
                        styles.description
                      )}
                    >
                      {opt.description}
                    </span>
                  )}
                </span>
              </motion.button>
            );
          })}
        </div>
        <div className={cn("text-[11px]", styles.hintText)}>
          {selectedList.length > 0
            ? `${selectedList.length} selected`
            : "Select one or more options"}
        </div>
      </div>
    );
  }

  if (question.type === "select") {
    return (
      <SelectControl
        id={inputId}
        options={normalizedOptions}
        value={typeof value === "string" ? value : ""}
        onChange={onChange}
        placeholder={question.placeholder}
        disabled={disabled}
        invalid={invalid}
        describedBy={describedBy}
        styles={styles}
        shouldReduceMotion={shouldReduceMotion}
      />
    );
  }

  if (question.type === "consent") {
    const checked = value === true;
    const labelText =
      question.consentLabel ||
      question.placeholder ||
      "I agree to the privacy policy and terms of service.";

    return (
      <button
        id={inputId}
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "flex min-h-[48px] w-full cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
          checked ? styles.optionCardSelected : styles.optionCard,
          styles.focusRing,
          invalid && !checked && "border-red-500 ring-1 ring-red-500/30",
          optionCardClassName
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors",
            checked
              ? styles.optionIndicatorSelected
              : styles.optionIndicator
          )}
        >
          {checked && <Check className="h-3 w-3 stroke-[2.75]" />}
        </span>
        <span className="text-sm leading-snug">{labelText}</span>
      </button>
    );
  }

  // Default: "text" | "email"
  const strVal = typeof value === "string" ? value : "";
  return (
    <div
      className={cn(
        "flex w-full items-center rounded-xl border px-3.5 transition-all",
        styles.inputSurface,
        invalid && "border-red-500 ring-1 ring-red-500/30"
      )}
    >
      <input
        ref={inputRef}
        id={inputId}
        type={question.type === "email" ? "email" : "text"}
        inputMode={question.type === "email" ? "email" : "text"}
        autoComplete={question.type === "email" ? "email" : "off"}
        disabled={disabled}
        value={strVal}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        placeholder={
          question.placeholder ||
          (question.type === "email"
            ? "you@company.com"
            : "Type your answer...")
        }
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onCommit();
          }
        }}
        className={cn(
          "h-11 w-full bg-transparent text-base outline-none focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed sm:text-sm",
          styles.inputText
        )}
      />
    </div>
  );
}

interface SuccessScreenProps {
  title: string;
  message: string;
  resetLabel: string;
  visibleQuestions: ConversationalQuestion[];
  answers: ConversationalAnswers;
  skippedIds: Set<string>;
  onReset: () => void;
  onClose?: () => void;
  styles: ThemeStyles;
  shouldReduceMotion: boolean;
  className?: string;
}

function SuccessScreen({
  title,
  message,
  resetLabel,
  visibleQuestions,
  answers,
  skippedIds,
  onReset,
  onClose,
  styles,
  shouldReduceMotion,
  className,
}: SuccessScreenProps) {
  const answeredSummary = visibleQuestions.filter(
    (q) => !skippedIds.has(q.id) && !isValueEmpty(answers[q.id], q.type)
  );

  return (
    <motion.div
      initial={
        shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.98 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={shouldReduceMotion ? { duration: 0 } : SPRING_GENTLE}
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-1 flex-col items-center justify-center px-5 py-10 text-center sm:px-8 sm:py-12",
        className
      )}
    >
      <motion.div
        initial={shouldReduceMotion ? { scale: 1 } : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 360, damping: 22, delay: 0.05 }
        }
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-2xl border",
          styles.successIconWrap
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <motion.path
            d="M5 13l4 4L19 7"
            initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.35,
              delay: shouldReduceMotion ? 0 : 0.12,
              ease: "easeOut",
            }}
          />
        </svg>
      </motion.div>

      <h3 className={cn("mt-4 text-lg font-semibold tracking-tight", styles.title)}>
        {title}
      </h3>
      <p className={cn("mt-1.5 max-w-md text-sm leading-relaxed", styles.description)}>
        {message}
      </p>

      {answeredSummary.length > 0 && (
        <div
          className={cn(
            "mt-6 w-full max-w-md rounded-xl border p-4 text-left",
            styles.summaryCard
          )}
        >
          <div
            className={cn(
              "mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
              styles.hintText
            )}
          >
            Summary
          </div>
          <dl className="space-y-2.5">
            {answeredSummary.map((q) => (
              <div
                key={q.id}
                className="flex flex-col gap-0.5 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
              >
                <dt className={cn("min-w-0 font-medium [overflow-wrap:anywhere]", styles.description)}>
                  {resolveText(q.question, answers).slice(0, 48)}
                  {resolveText(q.question, answers).length > 48 ? "…" : ""}
                </dt>
                <dd
                  className={cn(
                    "min-w-0 font-medium [overflow-wrap:anywhere] sm:text-right",
                    styles.title
                  )}
                >
                  {formatAnswerForDisplay(q, answers[q.id], false)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onReset}
          className={cn(
            "inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium transition-colors sm:min-h-[38px]",
            styles.secondaryButton,
            styles.focusRing
          )}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{resetLabel}</span>
        </button>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className={cn(
              "inline-flex min-h-[44px] cursor-pointer items-center rounded-xl px-4 py-2 text-xs font-medium transition-colors sm:min-h-[38px]",
              styles.ghostButton,
              styles.focusRing
            )}
          >
            Done
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ========================================================================== */
/* 5. MAIN COMPONENT: ConversationalContact                                   */
/* ========================================================================== */

export function ConversationalContact({
  title = "Let's talk about your project",
  description = "We'll ask you a few quick questions to understand your requirements.",
  questions,
  mode = "chat",
  layout = "inline",
  fullscreenDisplay = "overlay",
  popupPosition = "bottom-right",
  allowExpand = true,
  contained = false,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  trigger,
  triggerLabel = "Contact us",
  theme = "system",
  showProgress = true,
  allowBack = true,
  autoAdvance = true,
  showTimestamp = false,
  avatar,
  statusText,
  showStatus = false,
  estimatedTime,
  submitLabel = "Send message",
  continueLabel = "Continue",
  skipLabel = "Skip",
  successTitle = "Message received",
  successMessage = "Thanks for reaching out. We'll review your details and get back to you shortly.",
  resetLabel = "Send another message",
  initialAnswers,
  onSubmit,
  onAnswerChange,
  onStepChange,
  className,
  classNames,
}: ConversationalContactProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const uid = useId();
  const titleId = `${uid}-title`;
  const styles = useMemo(() => getThemeStyles(theme), [theme]);

  // Open/expand state for popup & fullscreen overlay layouts
  const isControlledOpen = controlledOpen !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = isControlledOpen ? controlledOpen : uncontrolledOpen;
  const [popupExpanded, setPopupExpanded] = useState(false);
  const [mounted, setMounted] = useState(false);

  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const dialogPanelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (!isControlledOpen) {
        setUncontrolledOpen(next);
      }
      if (!next) {
        setPopupExpanded(false);
      }
      onOpenChange?.(next);
    },
    [isControlledOpen, onOpenChange]
  );

  // Determine effective layout (popup can expand into fullscreen overlay)
  const effectiveLayout: ConversationalLayout =
    layout === "popup" && popupExpanded ? "fullscreen" : layout;
  const isOverlayDialog =
    effectiveLayout === "popup" ||
    (effectiveLayout === "fullscreen" && fullscreenDisplay === "overlay");
  const isFullscreenLayout = effectiveLayout === "fullscreen";

  // Reset popup expansion when layout prop changes away from popup
  useEffect(() => {
    if (layout !== "popup") {
      setPopupExpanded(false);
    }
  }, [layout]);

  // Body scroll lock, initial focus & focus trap for overlay dialogs
  useEffect(() => {
    if (!isOverlayDialog || !isOpen) return;

    const prevOverflow =
      !contained && isFullscreenLayout && typeof document !== "undefined"
        ? document.body.style.overflow
        : undefined;

    if (!contained && isFullscreenLayout && typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
    }

    const focusTimer = setTimeout(() => {
      const panel = dialogPanelRef.current;
      if (panel && !panel.contains(document.activeElement)) {
        panel.focus({ preventScroll: true });
      }
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenState(false);
        requestAnimationFrame(() => triggerBtnRef.current?.focus());
        return;
      }

      if (e.key === "Tab" && isFullscreenLayout && dialogPanelRef.current) {
        const focusables = dialogPanelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      if (prevOverflow !== undefined && typeof document !== "undefined") {
        document.body.style.overflow = prevOverflow;
      }
    };
  }, [isOverlayDialog, isOpen, isFullscreenLayout, contained, setOpenState]);

  const buildInitialAnswers = useCallback((): ConversationalAnswers => {
    const seed: ConversationalAnswers = {};
    for (const q of questions) {
      if (q.defaultValue !== undefined) {
        seed[q.id] = q.defaultValue;
      }
    }
    if (initialAnswers) {
      Object.assign(seed, initialAnswers);
    }
    return seed;
  }, [questions, initialAnswers]);

  const [answers, setAnswers] = useState<ConversationalAnswers>(buildInitialAnswers);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [skippedIds, setSkippedIds] = useState<Set<string>>(() => new Set());
  const [timestamps, setTimestamps] = useState<Record<string, string>>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const submitLockRef = useRef(false);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visibleQuestions = useMemo(
    () => getVisibleQuestions(questions, answers),
    [questions, answers]
  );

  useEffect(() => {
    if (visibleQuestions.length === 0) return;
    if (currentIndex >= visibleQuestions.length) {
      setCurrentIndex(visibleQuestions.length - 1);
    }
  }, [visibleQuestions.length, currentIndex]);

  const currentQuestion = visibleQuestions[currentIndex] ?? null;
  const isLastStep =
    visibleQuestions.length > 0 && currentIndex === visibleQuestions.length - 1;
  const isBusy = isValidating || submitStatus === "submitting";

  useEffect(() => {
    if (!currentQuestion || submitStatus === "success") return;
    const text = resolveText(currentQuestion.question, answers);
    setAnnouncement(
      `Step ${currentIndex + 1} of ${visibleQuestions.length}: ${text}`
    );
    onStepChange?.(currentIndex, currentQuestion, visibleQuestions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, currentQuestion?.id, visibleQuestions.length, submitStatus]);

  useEffect(() => {
    if (mode !== "chat" || submitStatus === "success") return;
    const el = scrollContainerRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => {
      if (typeof el.scrollTo === "function") {
        el.scrollTo({
          top: el.scrollHeight,
          behavior: shouldReduceMotion ? "auto" : "smooth",
        });
      } else {
        el.scrollTop = el.scrollHeight;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [currentIndex, visibleQuestions.length, mode, submitStatus, shouldReduceMotion]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  const recordTimestamp = useCallback(
    (key: string) => {
      if (!showTimestamp) return;
      setTimestamps((prev) => ({
        ...prev,
        [key]: formatTimeLabel(new Date()),
      }));
    },
    [showTimestamp]
  );

  useEffect(() => {
    if (showTimestamp && currentQuestion && !timestamps[`q:${currentQuestion.id}`]) {
      recordTimestamp(`q:${currentQuestion.id}`);
    }
  }, [showTimestamp, currentQuestion, timestamps, recordTimestamp]);

  const buildCleanSubmissionPayload = useCallback(
    (sourceAnswers: ConversationalAnswers): ConversationalAnswers => {
      const finalVisible = getVisibleQuestions(questions, sourceAnswers);
      const payload: ConversationalAnswers = {};
      for (const q of finalVisible) {
        const val = sourceAnswers[q.id];
        if (!skippedIds.has(q.id) && val !== undefined && val !== "") {
          if (Array.isArray(val) && val.length === 0 && !q.required) {
            continue;
          }
          payload[q.id] = val;
        }
      }
      return payload;
    },
    [questions, skippedIds]
  );

  const performSubmit = useCallback(
    async (latestAnswers: ConversationalAnswers) => {
      if (submitLockRef.current) return;
      submitLockRef.current = true;
      setSubmitStatus("submitting");
      setSubmitError(null);

      try {
        const payload = buildCleanSubmissionPayload(latestAnswers);
        await onSubmit?.(payload);
        setSubmitStatus("success");
        setAnnouncement("Form submitted successfully.");
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : "Something went wrong while sending your message. Please try again.";
        setSubmitStatus("error");
        setSubmitError(message);
        setAnnouncement(`Submission error: ${message}`);
      } finally {
        submitLockRef.current = false;
      }
    },
    [buildCleanSubmissionPayload, onSubmit]
  );

  const handleAnswerUpdate = useCallback(
    (questionId: string, nextValue: ConversationalAnswerValue) => {
      setValidationError(null);
      if (submitStatus === "error") {
        setSubmitStatus("idle");
        setSubmitError(null);
      }

      setSkippedIds((prev) => {
        if (!prev.has(questionId)) return prev;
        const next = new Set(prev);
        next.delete(questionId);
        return next;
      });

      setAnswers((prev) => {
        const nextAnswers = { ...prev, [questionId]: nextValue };
        onAnswerChange?.(questionId, nextValue, nextAnswers);
        return nextAnswers;
      });
    },
    [onAnswerChange, submitStatus]
  );

  const handleAdvance = useCallback(
    async (overrideValue?: ConversationalAnswerValue) => {
      if (!currentQuestion || isBusy) return;

      const valueToCheck =
        overrideValue !== undefined
          ? overrideValue
          : answers[currentQuestion.id];

      const nextAnswersSnapshot =
        overrideValue !== undefined
          ? { ...answers, [currentQuestion.id]: overrideValue }
          : answers;

      setIsValidating(true);
      setValidationError(null);
      const error = await validateQuestionAnswer(
        currentQuestion,
        valueToCheck,
        nextAnswersSnapshot
      );
      setIsValidating(false);

      if (error) {
        setValidationError(error);
        return;
      }

      recordTimestamp(`a:${currentQuestion.id}`);

      const updatedVisible = getVisibleQuestions(questions, nextAnswersSnapshot);
      const activeIdx = updatedVisible.findIndex(
        (q) => q.id === currentQuestion.id
      );
      const nextIdx = activeIdx >= 0 ? activeIdx + 1 : currentIndex + 1;

      if (nextIdx >= updatedVisible.length) {
        await performSubmit(nextAnswersSnapshot);
      } else {
        setDirection(1);
        setCurrentIndex(nextIdx);
        recordTimestamp(`q:${updatedVisible[nextIdx].id}`);
      }
    },
    [
      currentQuestion,
      isBusy,
      answers,
      questions,
      currentIndex,
      performSubmit,
      recordTimestamp,
    ]
  );

  const handleCommitFromInput = useCallback(
    (overrideValue?: ConversationalAnswerValue) => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
      if (overrideValue !== undefined && currentQuestion?.type === "choice") {
        const delay = shouldReduceMotion ? 0 : 140;
        if (delay === 0) {
          void handleAdvance(overrideValue);
          return;
        }
        autoAdvanceTimerRef.current = setTimeout(() => {
          void handleAdvance(overrideValue);
        }, delay);
        return;
      }
      void handleAdvance(overrideValue);
    },
    [currentQuestion?.type, handleAdvance, shouldReduceMotion]
  );

  const handleSkip = useCallback(() => {
    if (!currentQuestion || currentQuestion.required || isBusy) return;
    setValidationError(null);
    setSkippedIds((prev) => {
      const next = new Set(prev);
      next.add(currentQuestion.id);
      return next;
    });
    recordTimestamp(`a:${currentQuestion.id}`);

    const nextAnswers = { ...answers };
    delete nextAnswers[currentQuestion.id];
    setAnswers(nextAnswers);

    const updatedVisible = getVisibleQuestions(questions, nextAnswers);
    const activeIdx = updatedVisible.findIndex(
      (q) => q.id === currentQuestion.id
    );
    const nextIdx = activeIdx >= 0 ? activeIdx + 1 : currentIndex + 1;

    if (nextIdx >= updatedVisible.length) {
      void performSubmit(nextAnswers);
    } else {
      setDirection(1);
      setCurrentIndex(nextIdx);
      recordTimestamp(`q:${updatedVisible[nextIdx].id}`);
    }
  }, [
    currentQuestion,
    isBusy,
    answers,
    questions,
    currentIndex,
    performSubmit,
    recordTimestamp,
  ]);

  const handleBack = useCallback(() => {
    if (!allowBack || currentIndex <= 0 || isBusy) return;
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
    }
    setValidationError(null);
    setSubmitError(null);
    if (submitStatus === "error") setSubmitStatus("idle");
    setDirection(-1);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, [allowBack, currentIndex, isBusy, submitStatus]);

  const handleJumpToStep = useCallback(
    (targetIdx: number) => {
      if (!allowBack || isBusy || targetIdx < 0 || targetIdx >= currentIndex) {
        return;
      }
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
      setValidationError(null);
      setSubmitError(null);
      if (submitStatus === "error") setSubmitStatus("idle");
      setDirection(-1);
      setCurrentIndex(targetIdx);
    },
    [allowBack, currentIndex, isBusy, submitStatus]
  );

  const handleReset = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
    }
    setAnswers(buildInitialAnswers());
    setCurrentIndex(0);
    setDirection(1);
    setSkippedIds(new Set());
    setTimestamps({});
    setValidationError(null);
    setSubmitError(null);
    setSubmitStatus("idle");
    setAnnouncement("Conversation reset.");
  }, [buildInitialAnswers]);

  const handleCloseOverlay = useCallback(() => {
    setOpenState(false);
    requestAnimationFrame(() => triggerBtnRef.current?.focus());
  }, [setOpenState]);

  const totalSteps = visibleQuestions.length;
  const currentStepNumber = totalSteps > 0 ? currentIndex + 1 : 0;
  const progressPercent =
    submitStatus === "success"
      ? 100
      : totalSteps > 0
        ? (currentIndex / totalSteps) * 100
        : 0;

  const historyItems = visibleQuestions.slice(0, currentIndex);
  const inputId = currentQuestion ? `${uid}-input-${currentQuestion.id}` : `${uid}-input`;
  const labelId = currentQuestion ? `${uid}-label-${currentQuestion.id}` : `${uid}-label`;
  const errorId = `${uid}-error`;

  const isCompactWidth = effectiveLayout === "popup";

  /* ---- Core Surface Content (Shared across inline, popup, fullscreen) ---- */
  const surfaceNode = (
    <section
      ref={dialogPanelRef}
      tabIndex={isOverlayDialog ? -1 : undefined}
      role={isOverlayDialog ? "dialog" : undefined}
      aria-modal={isOverlayDialog && isFullscreenLayout ? true : undefined}
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? "Conversational contact form" : undefined}
      className={cn(
        "relative flex w-full flex-col overflow-hidden transition-colors focus:outline-none focus-visible:outline-none",
        isFullscreenLayout
          ? cn(
              contained ? "h-full w-full" : "h-dvh w-screen",
              styles.fullscreenSurface
            )
          : effectiveLayout === "popup"
            ? cn(
                "border",
                styles.root,
                styles.popupShadow,
                contained
                  ? "h-full w-full rounded-2xl"
                  : "h-[min(88dvh,600px)] w-full rounded-t-2xl rounded-b-none pb-[env(safe-area-inset-bottom)] sm:h-[min(580px,calc(100dvh-6.5rem))] sm:w-[410px] sm:rounded-2xl sm:pb-0"
              )
            : cn("rounded-2xl border", styles.root),
        !isFullscreenLayout && className,
        classNames?.root
      )}
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <ConversationHeader
        title={title}
        description={description}
        titleId={titleId}
        avatar={avatar}
        statusText={statusText}
        showStatus={showStatus}
        estimatedTime={estimatedTime}
        showProgress={showProgress && submitStatus !== "success"}
        currentStepNumber={currentStepNumber}
        totalSteps={totalSteps}
        progressPercent={progressPercent}
        isFullscreenLayout={isFullscreenLayout}
        isCompactWidth={isCompactWidth}
        contained={contained}
        canExpand={
          allowExpand && (layout === "popup" || popupExpanded)
        }
        isExpanded={popupExpanded}
        onToggleExpand={() => setPopupExpanded((prev) => !prev)}
        canClose={isOverlayDialog}
        onClose={handleCloseOverlay}
        styles={styles}
        shouldReduceMotion={shouldReduceMotion}
        headerClassName={classNames?.header}
        progressClassName={classNames?.progress}
      />

      {questions.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8 text-center text-sm">
          No questions configured.
        </div>
      ) : submitStatus === "success" ? (
        <SuccessScreen
          title={successTitle}
          message={successMessage}
          resetLabel={resetLabel}
          visibleQuestions={visibleQuestions}
          answers={answers}
          skippedIds={skippedIds}
          onReset={handleReset}
          onClose={isOverlayDialog ? handleCloseOverlay : undefined}
          styles={styles}
          shouldReduceMotion={shouldReduceMotion}
          className={classNames?.successState}
        />
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void handleAdvance();
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          {mode === "chat" ? (
            /* ---------------- CHAT MODE ---------------- */
            <>
              <div
                ref={scrollContainerRef}
                className={cn(
                  "flex flex-1 flex-col gap-3.5 overflow-y-auto overscroll-contain",
                  isFullscreenLayout
                    ? "px-4 py-6 sm:px-8 sm:py-8"
                    : effectiveLayout === "popup"
                      ? "min-h-0 p-4"
                      : "max-h-[400px] min-h-[260px] p-4 sm:p-5",
                  styles.conversation,
                  classNames?.conversation
                )}
              >
                <div
                  className={cn(
                    "flex flex-col gap-3.5",
                    isFullscreenLayout && "mx-auto w-full max-w-2xl"
                  )}
                >
                  {/* Past Q&A History */}
                  {historyItems.map((item, idx) => {
                    const qText = resolveText(item.question, answers);
                    const dText = resolveText(item.description, answers);
                    const wasSkipped = skippedIds.has(item.id);
                    const formattedAnswer = formatAnswerForDisplay(
                      item,
                      answers[item.id],
                      wasSkipped
                    );

                    return (
                      <div key={item.id} className="flex flex-col gap-2.5">
                        {/* Assistant Past Question */}
                        <div className="flex items-end gap-2">
                          <div
                            aria-hidden="true"
                            className={cn(
                              "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border",
                              styles.miniAvatar
                            )}
                          >
                            <Sparkles className="h-3 w-3" />
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                            <div
                              className={cn(
                                "max-w-[88%] rounded-2xl rounded-bl-sm border px-3.5 py-2.5 text-sm leading-relaxed [overflow-wrap:anywhere] sm:max-w-[80%]",
                                styles.assistantBubble,
                                classNames?.assistantBubble
                              )}
                            >
                              <p>{qText}</p>
                              {dText && (
                                <p className={cn("mt-1 text-xs", styles.assistantDesc)}>
                                  {dText}
                                </p>
                              )}
                            </div>
                            {showTimestamp && timestamps[`q:${item.id}`] && (
                              <span className={cn("px-1 font-mono text-[10px]", styles.timestamp)}>
                                {timestamps[`q:${item.id}`]}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* User Past Answer */}
                        <motion.div
                          initial={
                            shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 10, y: 4 }
                          }
                          animate={{ opacity: 1, x: 0, y: 0 }}
                          transition={shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY}
                          className="flex flex-col items-end gap-1"
                        >
                          <div className="group flex max-w-[90%] items-center gap-1 sm:max-w-[80%]">
                            {allowBack && (
                              <button
                                type="button"
                                onClick={() => handleJumpToStep(idx)}
                                title="Edit this answer"
                                aria-label={`Edit answer for ${qText}`}
                                className={cn(
                                  "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg opacity-75 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:opacity-100",
                                  styles.ghostButton,
                                  styles.focusRing
                                )}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <div
                              className={cn(
                                "min-w-0 rounded-2xl rounded-br-sm px-3.5 py-2 text-sm leading-relaxed [overflow-wrap:anywhere]",
                                wasSkipped
                                  ? styles.userBubbleSkipped
                                  : styles.userBubble,
                                classNames?.userBubble
                              )}
                            >
                              {formattedAnswer}
                            </div>
                          </div>
                          {showTimestamp && timestamps[`a:${item.id}`] && (
                            <span className={cn("px-1 font-mono text-[10px]", styles.timestamp)}>
                              {timestamps[`a:${item.id}`]}
                            </span>
                          )}
                        </motion.div>
                      </div>
                    );
                  })}

                  {/* Active Assistant Question */}
                  {currentQuestion && (
                    <motion.div
                      key={currentQuestion.id}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 8, scale: 0.985 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={shouldReduceMotion ? { duration: 0 } : SPRING_GENTLE}
                      className="flex items-end gap-2"
                    >
                      <div
                        aria-hidden="true"
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border",
                          styles.miniAvatar
                        )}
                      >
                        <Sparkles className="h-3 w-3" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                        <div
                          className={cn(
                            "max-w-[92%] rounded-2xl rounded-bl-sm border px-3.5 py-2.5 text-sm leading-relaxed [overflow-wrap:anywhere] sm:max-w-[82%]",
                            styles.assistantBubble,
                            classNames?.assistantBubble
                          )}
                        >
                          {currentQuestion.type === "choice" ||
                          currentQuestion.type === "multiple-choice" ||
                          currentQuestion.type === "consent" ? (
                            <span id={labelId} className="block font-medium">
                              {resolveText(currentQuestion.question, answers)}
                              {currentQuestion.required && (
                                <span
                                  aria-hidden="true"
                                  className="ml-1 text-red-500"
                                >
                                  *
                                </span>
                              )}
                            </span>
                          ) : (
                            <label
                              id={labelId}
                              htmlFor={inputId}
                              className="block cursor-text font-medium"
                            >
                              {resolveText(currentQuestion.question, answers)}
                              {currentQuestion.required && (
                                <span
                                  aria-hidden="true"
                                  className="ml-1 text-red-500"
                                >
                                  *
                                </span>
                              )}
                            </label>
                          )}
                          {currentQuestion.description && (
                            <p className={cn("mt-1 text-xs", styles.assistantDesc)}>
                              {resolveText(currentQuestion.description, answers)}
                            </p>
                          )}
                        </div>
                        {showTimestamp && timestamps[`q:${currentQuestion.id}`] && (
                          <span className={cn("px-1 font-mono text-[10px]", styles.timestamp)}>
                            {timestamps[`q:${currentQuestion.id}`]}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Persistent Dynamic Input Dock */}
              {currentQuestion && (
                <div
                  className={cn(
                    "shrink-0 border-t",
                    isFullscreenLayout
                      ? cn(
                          "px-4 py-4 sm:px-8 sm:py-5",
                          !contained && "pb-[max(1rem,env(safe-area-inset-bottom))]"
                        )
                      : "p-3.5 sm:p-5",
                    styles.inputArea,
                    classNames?.inputArea
                  )}
                >
                  <motion.div
                    key={`dock-${currentQuestion.id}`}
                    initial={
                      shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.14 }}
                    className={cn(
                      "space-y-3",
                      isFullscreenLayout && "mx-auto w-full max-w-2xl"
                    )}
                  >
                    <QuestionInput
                      question={currentQuestion}
                      inputId={inputId}
                      labelId={labelId}
                      errorId={errorId}
                      value={answers[currentQuestion.id]}
                      error={validationError}
                      disabled={isBusy}
                      onChange={(val) =>
                        handleAnswerUpdate(currentQuestion.id, val)
                      }
                      onCommit={handleCommitFromInput}
                      autoAdvanceChoice={autoAdvance}
                      compactWidth={isCompactWidth}
                      styles={styles}
                      shouldReduceMotion={shouldReduceMotion}
                      optionCardClassName={classNames?.optionCard}
                    />

                    {validationError && (
                      <div
                        id={errorId}
                        role="alert"
                        className={cn(
                          "flex items-center gap-1.5 text-xs font-medium",
                          styles.errorText
                        )}
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{validationError}</span>
                      </div>
                    )}

                    {submitError && (
                      <div
                        role="alert"
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs",
                          styles.errorBanner
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>{submitError}</span>
                        </div>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void performSubmit(answers)}
                          className="shrink-0 cursor-pointer rounded-md px-1.5 py-0.5 font-semibold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
                        >
                          Retry
                        </button>
                      </div>
                    )}

                    {/* Action Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <div className="flex items-center gap-1.5">
                        {allowBack && currentIndex > 0 && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={handleBack}
                            className={cn(
                              "inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors disabled:opacity-50 sm:min-h-[38px]",
                              styles.secondaryButton,
                              styles.focusRing
                            )}
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>Back</span>
                          </button>
                        )}

                        {!currentQuestion.required && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={handleSkip}
                            className={cn(
                              "inline-flex min-h-[44px] cursor-pointer items-center rounded-xl px-3 text-xs font-medium transition-colors disabled:opacity-50 sm:min-h-[38px]",
                              styles.ghostButton,
                              styles.focusRing
                            )}
                          >
                            {currentQuestion.skipLabel || skipLabel}
                          </button>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isBusy}
                        className={cn(
                          "ml-auto inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors disabled:cursor-not-allowed sm:min-h-[38px]",
                          styles.primaryButton,
                          styles.focusRing,
                          classNames?.submitButton
                        )}
                      >
                        {isBusy ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>
                              {submitStatus === "submitting"
                                ? "Sending..."
                                : "Checking..."}
                            </span>
                          </>
                        ) : isLastStep ? (
                          <>
                            <span>{submitLabel}</span>
                            <Send className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            <span>{continueLabel}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </>
          ) : (
            /* ---------------- GUIDED MODE ---------------- */
            <div
              className={cn(
                "flex flex-1 flex-col overflow-y-auto overscroll-contain",
                isFullscreenLayout
                  ? cn(
                      "px-4 py-6 sm:px-8 sm:py-12",
                      !contained && "pb-[max(1.5rem,env(safe-area-inset-bottom))]"
                    )
                  : "p-4 sm:p-7",
                classNames?.conversation
              )}
            >
              <div
                className={cn(
                  "flex flex-1 flex-col justify-between",
                  isFullscreenLayout && "mx-auto my-auto w-full max-w-xl flex-initial"
                )}
              >
                {currentQuestion && (
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`guided-${currentQuestion.id}`}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: direction * 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: direction * -10 }
                      }
                      transition={
                        shouldReduceMotion ? { duration: 0 } : SPRING_GENTLE
                      }
                      className="space-y-5"
                    >
                      <div className="space-y-1.5">
                        {currentQuestion.type === "choice" ||
                        currentQuestion.type === "multiple-choice" ||
                        currentQuestion.type === "consent" ? (
                          <span
                            id={labelId}
                            className={cn(
                              "block font-semibold tracking-tight",
                              isFullscreenLayout
                                ? "text-xl sm:text-2xl"
                                : "text-base sm:text-lg",
                              styles.title
                            )}
                          >
                            {resolveText(currentQuestion.question, answers)}
                            {currentQuestion.required && (
                              <span aria-hidden="true" className="ml-1 text-red-500">
                                *
                              </span>
                            )}
                          </span>
                        ) : (
                          <label
                            id={labelId}
                            htmlFor={inputId}
                            className={cn(
                              "block font-semibold tracking-tight",
                              isFullscreenLayout
                                ? "text-xl sm:text-2xl"
                                : "text-base sm:text-lg",
                              styles.title
                            )}
                          >
                            {resolveText(currentQuestion.question, answers)}
                            {currentQuestion.required && (
                              <span aria-hidden="true" className="ml-1 text-red-500">
                                *
                              </span>
                            )}
                          </label>
                        )}
                        {currentQuestion.description && (
                          <p
                            className={cn(
                              "text-xs leading-relaxed sm:text-sm",
                              styles.description
                            )}
                          >
                            {resolveText(currentQuestion.description, answers)}
                          </p>
                        )}
                      </div>

                      <QuestionInput
                        question={currentQuestion}
                        inputId={inputId}
                        labelId={labelId}
                        errorId={errorId}
                        value={answers[currentQuestion.id]}
                        error={validationError}
                        disabled={isBusy}
                        onChange={(val) =>
                          handleAnswerUpdate(currentQuestion.id, val)
                        }
                        onCommit={handleCommitFromInput}
                        autoAdvanceChoice={autoAdvance}
                        compactWidth={isCompactWidth}
                        styles={styles}
                        shouldReduceMotion={shouldReduceMotion}
                        optionCardClassName={classNames?.optionCard}
                      />

                      {validationError && (
                        <div
                          id={errorId}
                          role="alert"
                          className={cn(
                            "flex items-center gap-1.5 text-xs font-medium",
                            styles.errorText
                          )}
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{validationError}</span>
                        </div>
                      )}

                      {submitError && (
                        <div
                          role="alert"
                          className={cn(
                            "flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs",
                            styles.errorBanner
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{submitError}</span>
                          </div>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void performSubmit(answers)}
                            className="shrink-0 cursor-pointer rounded-md px-1.5 py-0.5 font-semibold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
                          >
                            Retry
                          </button>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                )}

                {/* Guided Action Footer */}
                {currentQuestion && (
                  <div className="mt-7 flex flex-wrap items-center justify-between gap-2 pt-2">
                    <div className="flex items-center gap-1.5">
                      {allowBack && currentIndex > 0 && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={handleBack}
                          className={cn(
                            "inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors disabled:opacity-50 sm:min-h-[40px]",
                            styles.secondaryButton,
                            styles.focusRing
                          )}
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          <span>Back</span>
                        </button>
                      )}

                      {!currentQuestion.required && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={handleSkip}
                          className={cn(
                            "inline-flex min-h-[44px] cursor-pointer items-center rounded-xl px-3.5 text-xs font-medium transition-colors disabled:opacity-50 sm:min-h-[40px]",
                            styles.ghostButton,
                            styles.focusRing
                          )}
                        >
                          {currentQuestion.skipLabel || skipLabel}
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isBusy}
                      className={cn(
                        "ml-auto inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-5 text-xs font-semibold transition-colors disabled:cursor-not-allowed sm:min-h-[40px]",
                        styles.primaryButton,
                        styles.focusRing,
                        classNames?.submitButton
                      )}
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>
                            {submitStatus === "submitting"
                              ? "Sending..."
                              : "Checking..."}
                          </span>
                        </>
                      ) : isLastStep ? (
                        <>
                          <span>{submitLabel}</span>
                          <Send className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          <span>{continueLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </form>
      )}
    </section>
  );

  /* ---- Layout 1: Normal Embedded Inline ---- */
  if (layout === "inline") {
    return surfaceNode;
  }

  /* ---- Layout 2: Fullscreen Page Canvas ---- */
  if (layout === "fullscreen" && fullscreenDisplay === "page") {
    return (
      <div
        className={cn(
          contained ? "h-full min-h-[540px] w-full" : "min-h-dvh w-full",
          "flex flex-col",
          styles.fullscreenSurface,
          className
        )}
      >
        {surfaceNode}
      </div>
    );
  }

  /* ---- Layout 3: Popup Widget OR Fullscreen Modal Overlay ---- */
  const renderTrigger = () => {
    if (trigger) {
      if (React.isValidElement<{ onClick?: React.MouseEventHandler }>(trigger)) {
        const existingOnClick = trigger.props.onClick;
        return React.cloneElement(trigger, {
          onClick: (e: React.MouseEvent) => {
            existingOnClick?.(e);
            setOpenState(!isOpen);
          },
        });
      }
      return (
        <button
          ref={triggerBtnRef}
          type="button"
          onClick={() => setOpenState(!isOpen)}
          className={cn("inline-flex cursor-pointer", styles.focusRing)}
        >
          {trigger}
        </button>
      );
    }

    if (layout === "popup") {
      return (
        <motion.button
          ref={triggerBtnRef}
          type="button"
          onClick={() => setOpenState(!isOpen)}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label={isOpen ? "Close contact widget" : triggerLabel}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          transition={SPRING_SNAPPY}
          className={cn(
            "inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full border px-4 text-xs font-semibold transition-colors",
            styles.launcherButton,
            styles.focusRing,
            classNames?.trigger
          )}
        >
          <span className="relative flex h-4 w-4 items-center justify-center">
            {isOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <MessageSquare className="h-4 w-4" />
            )}
          </span>
          <span>{isOpen ? "Close" : triggerLabel}</span>
          {!isOpen && (showStatus || statusText) && (
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-500"
            />
          )}
        </motion.button>
      );
    }

    return (
      <button
        ref={triggerBtnRef}
        type="button"
        onClick={() => setOpenState(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={cn(
          "inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors",
          styles.primaryButton,
          styles.focusRing,
          classNames?.trigger
        )}
      >
        <Maximize2 className="h-3.5 w-3.5" />
        <span>{triggerLabel}</span>
      </button>
    );
  };

  const overlayContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {isFullscreenLayout ? (
            <motion.div
              key="cc-fullscreen-overlay"
              initial={
                shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }
              }
              transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
              className={cn(
                contained ? "absolute inset-0 z-40" : "fixed inset-0 z-[9980]",
                "flex flex-col",
                classNames?.backdrop
              )}
            >
              {surfaceNode}
            </motion.div>
          ) : (
            <motion.div
              key="cc-popup-panel"
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 14, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10, scale: 0.97 }
              }
              transition={shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY}
              style={{
                transformOrigin:
                  popupPosition === "bottom-left"
                    ? "bottom left"
                    : "bottom right",
              }}
              className={cn(
                contained
                  ? cn(
                      "absolute inset-x-3 bottom-[4.5rem] top-3 z-40 sm:inset-x-auto sm:top-auto sm:bottom-20 sm:h-[min(480px,calc(100%-6rem))] sm:w-[380px]",
                      popupPosition === "bottom-left"
                        ? "sm:left-4"
                        : "sm:right-4"
                    )
                  : cn(
                      "fixed inset-x-0 bottom-0 z-[9980] sm:inset-x-auto sm:bottom-20",
                      popupPosition === "bottom-left"
                        ? "sm:left-5"
                        : "sm:right-5"
                    )
              )}
            >
              {!contained && (
                <div
                  aria-hidden="true"
                  onClick={handleCloseOverlay}
                  className={cn(
                    "fixed inset-0 -z-10 sm:hidden",
                    styles.backdrop
                  )}
                />
              )}
              {surfaceNode}
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  );

  if (layout === "popup") {
    const launcherNode = (
      <div
        className={cn(
          contained
            ? cn(
                "absolute bottom-3 z-40",
                popupPosition === "bottom-left" ? "left-3" : "right-3"
              )
            : cn(
                "fixed z-[9980] bottom-[max(1rem,env(safe-area-inset-bottom))]",
                popupPosition === "bottom-left"
                  ? "left-[max(1rem,env(safe-area-inset-left))] sm:left-5"
                  : "right-[max(1rem,env(safe-area-inset-right))] sm:right-5",
                isOpen && "hidden sm:block"
              )
        )}
      >
        {renderTrigger()}
      </div>
    );

    if (contained) {
      return (
        <>
          {overlayContent}
          {launcherNode}
        </>
      );
    }

    return (
      <>
        {mounted ? createPortal(overlayContent, document.body) : null}
        {mounted ? createPortal(launcherNode, document.body) : launcherNode}
      </>
    );
  }

  // layout === "fullscreen" && fullscreenDisplay === "overlay"
  return (
    <>
      {renderTrigger()}
      {contained
        ? overlayContent
        : mounted
          ? createPortal(overlayContent, document.body)
          : null}
    </>
  );
}

export default ConversationalContact;
