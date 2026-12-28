"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CountryOption {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
  minLength: number;
  maxLength: number;
  placeholder: string;
}

export interface PhoneInputChangeValue {
  country: CountryOption;
  dialCode: string;
  nationalNumber: string;
  e164: string;
  isValid: boolean;
}

export interface PhoneInputProps {
  /** Field label. Default: "Phone number" */
  label?: string;
  /** Controlled national digits value. */
  value?: string;
  /** Initial uncontrolled digits value. */
  defaultValue?: string;
  /** Default ISO country code (e.g. "US", "IN", "GB"). Default: "IN" */
  defaultCountry?: string;
  /** Optional minimum length override. */
  minLength?: number;
  /** Optional maximum length override. */
  maxLength?: number;
  /** Custom countries list. */
  countries?: CountryOption[];
  /** Called whenever the number or selected country changes. */
  onChange?: (val: PhoneInputChangeValue) => void;
  /** Disable interactions. */
  disabled?: boolean;
  className?: string;
}

const DEFAULT_COUNTRIES: CountryOption[] = [
  { code: "IN", name: "India", dialCode: "+91", flag: "🇮🇳", minLength: 10, maxLength: 10, placeholder: "98765 43210" },
  { code: "US", name: "United States", dialCode: "+1", flag: "🇺🇸", minLength: 10, maxLength: 10, placeholder: "(415) 555-0192" },
  { code: "GB", name: "United Kingdom", dialCode: "+44", flag: "🇬🇧", minLength: 10, maxLength: 10, placeholder: "7700 900077" },
  { code: "DE", name: "Germany", dialCode: "+49", flag: "🇩🇪", minLength: 10, maxLength: 11, placeholder: "151 23456789" },
  { code: "FR", name: "France", dialCode: "+33", flag: "🇫🇷", minLength: 9, maxLength: 9, placeholder: "6 12 34 56 78" },
  { code: "JP", name: "Japan", dialCode: "+81", flag: "🇯🇵", minLength: 10, maxLength: 10, placeholder: "90 1234 5678" },
  { code: "AU", name: "Australia", dialCode: "+61", flag: "🇦🇺", minLength: 9, maxLength: 9, placeholder: "412 345 678" },
  { code: "SG", name: "Singapore", dialCode: "+65", flag: "🇸🇬", minLength: 8, maxLength: 8, placeholder: "8123 4567" },
  { code: "AE", name: "UAE", dialCode: "+971", flag: "🇦🇪", minLength: 9, maxLength: 9, placeholder: "50 123 4567" },
  { code: "CA", name: "Canada", dialCode: "+1", flag: "🇨🇦", minLength: 10, maxLength: 10, placeholder: "(416) 555-0148" },
  { code: "BR", name: "Brazil", dialCode: "+55", flag: "🇧🇷", minLength: 10, maxLength: 11, placeholder: "11 91234-5678" },
  { code: "NL", name: "Netherlands", dialCode: "+31", flag: "🇳🇱", minLength: 9, maxLength: 9, placeholder: "6 12345678" },
  { code: "ES", name: "Spain", dialCode: "+34", flag: "🇪🇸", minLength: 9, maxLength: 9, placeholder: "612 34 56 78" },
  { code: "SE", name: "Sweden", dialCode: "+46", flag: "🇸🇪", minLength: 7, maxLength: 10, placeholder: "70 123 45 67" },
  { code: "KR", name: "South Korea", dialCode: "+82", flag: "🇰🇷", minLength: 9, maxLength: 10, placeholder: "10 1234 5678" },
];

export function PhoneInput({
  label = "Phone number",
  value: controlledValue,
  defaultValue = "",
  defaultCountry = "IN",
  minLength: minOverride,
  maxLength: maxOverride,
  countries = DEFAULT_COUNTRIES,
  onChange,
  disabled = false,
  className,
}: PhoneInputProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const inputId = useId();
  const hintId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const safeCountries = countries.length > 0 ? countries : DEFAULT_COUNTRIES;
  const initialCountry =
    safeCountries.find((c) => c.code === defaultCountry) ?? safeCountries[0];

  const [country, setCountry] = useState<CountryOption>(initialCountry);
  const [internalDigits, setInternalDigits] = useState(() =>
    defaultValue.replace(/\D/g, "").slice(0, maxOverride ?? initialCountry.maxLength)
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [hitMaxHint, setHitMaxHint] = useState(false);

  const isControlled = controlledValue !== undefined;
  const digits = isControlled ? controlledValue.replace(/\D/g, "") : internalDigits;

  const minLen = minOverride ?? country.minLength;
  const maxLen = Math.max(minLen, maxOverride ?? country.maxLength);

  const length = digits.length;
  const isEmpty = length === 0;
  const isTooShort = !isEmpty && length < minLen;
  const isValid = length >= minLen && length <= maxLen;
  const progress = Math.min(1, length / Math.max(1, minLen));

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return safeCountries;
    return safeCountries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dialCode.includes(q)
    );
  }, [query, safeCountries]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setQuery("");
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [dropdownOpen]);

  // Focus search input when opening dropdown
  useEffect(() => {
    if (dropdownOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [dropdownOpen]);

  const emitChange = (nextCountry: CountryOption, nextDigits: string) => {
    const nextMin = minOverride ?? nextCountry.minLength;
    const nextMax = Math.max(nextMin, maxOverride ?? nextCountry.maxLength);
    onChange?.({
      country: nextCountry,
      dialCode: nextCountry.dialCode,
      nationalNumber: nextDigits,
      e164: `${nextCountry.dialCode}${nextDigits}`,
      isValid: nextDigits.length >= nextMin && nextDigits.length <= nextMax,
    });
  };

  const triggerMaxShake = () => {
    setShakeKey((k) => k + 1);
    setHitMaxHint(true);
    window.setTimeout(() => setHitMaxHint(false), 1400);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (raw.length > maxLen) {
      triggerMaxShake();
      const clamped = raw.slice(0, maxLen);
      if (!isControlled) setInternalDigits(clamped);
      emitChange(country, clamped);
      return;
    }
    if (!isControlled) setInternalDigits(raw);
    emitChange(country, raw);
  };

  const handleSelectCountry = (next: CountryOption) => {
    const nextMax = Math.max(minOverride ?? next.minLength, maxOverride ?? next.maxLength);
    const trimmed = digits.slice(0, nextMax);
    setCountry(next);
    if (!isControlled) setInternalDigits(trimmed);
    setDropdownOpen(false);
    setQuery("");
    emitChange(next, trimmed);
  };

  return (
    <div ref={containerRef} className={cn("w-full max-w-sm space-y-2", className)}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-neutral-700 dark:text-neutral-300"
          >
            {label}
          </label>
          <span className="font-mono text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
            {length}/{minLen === maxLen ? maxLen : `${minLen}–${maxLen}`} digits
          </span>
        </div>
      )}

      {/* Input shell */}
      <motion.div
        key={shakeKey}
        animate={
          shakeKey > 0 && !shouldReduceMotion
            ? { x: [0, -6, 6, -4, 4, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="relative"
      >
        <div
          className={cn(
            "flex h-11 w-full items-center overflow-hidden rounded-xl border bg-white transition-colors focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-white dark:bg-[#111113] dark:focus-within:ring-offset-[#0A0A0B]",
            isValid
              ? "border-emerald-400 focus-within:ring-emerald-500/40 dark:border-emerald-500/60"
              : isTooShort || hitMaxHint
                ? "border-amber-400 focus-within:ring-amber-500/35 dark:border-amber-500/60"
                : "border-neutral-200 focus-within:border-neutral-400 focus-within:ring-neutral-900/15 dark:border-white/[0.12] dark:focus-within:border-white/25 dark:focus-within:ring-white/15",
            disabled && "opacity-60"
          )}
        >
          {/* Country selector trigger */}
          <button
            type="button"
            disabled={disabled}
            onClick={() => setDropdownOpen((v) => !v)}
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            aria-label={`Select country code, current ${country.name} ${country.dialCode}`}
            className="flex h-full shrink-0 items-center gap-1.5 border-r border-neutral-200/80 px-3 text-sm transition-colors hover:bg-neutral-50 focus-visible:outline-none dark:border-white/[0.08] dark:hover:bg-white/[0.04]"
          >
            <span className="text-base leading-none" aria-hidden="true">
              {country.flag}
            </span>
            <span className="font-mono text-xs font-medium tabular-nums text-neutral-700 dark:text-neutral-200">
              {country.dialCode}
            </span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-neutral-400 transition-transform duration-200",
                dropdownOpen && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>

          {/* Digits input */}
          <input
            id={inputId}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            disabled={disabled}
            value={digits}
            onChange={handleInputChange}
            placeholder={country.placeholder}
            aria-invalid={isTooShort}
            aria-describedby={hintId}
            className="h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-sm tracking-wide text-neutral-950 placeholder:text-neutral-400 focus:outline-none dark:text-white dark:placeholder:text-neutral-600"
          />

          {/* Status icon */}
          <div className="flex w-9 shrink-0 items-center justify-center pr-1">
            <AnimatePresence mode="wait" initial={false}>
              {isValid && (
                <motion.span
                  key="valid"
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                  transition={{ type: "spring", stiffness: 520, damping: 24 }}
                  className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400"
                >
                  <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                </motion.span>
              )}
              {isTooShort && (
                <motion.span
                  key="short"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.14 }}
                  className="text-amber-500 dark:text-amber-400"
                >
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Animated country dropdown */}
        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              role="listbox"
              aria-label="Countries"
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, scale: 0.98 }
              }
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl dark:border-white/[0.1] dark:bg-[#141417]"
            >
              <div className="flex items-center gap-2 border-b border-neutral-100 px-3 py-2 dark:border-white/[0.06]">
                <Search className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search country or code…"
                  aria-label="Search country"
                  className="w-full bg-transparent text-xs text-neutral-950 placeholder:text-neutral-400 focus:outline-none dark:text-white dark:placeholder:text-neutral-500"
                />
              </div>

              <div className="max-h-52 overflow-y-auto p-1 scrollbar-hover">
                {filteredCountries.length === 0 ? (
                  <p className="py-6 text-center text-xs text-neutral-400">
                    No matching countries
                  </p>
                ) : (
                  filteredCountries.map((item) => {
                    const selected = item.code === country.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => handleSelectCountry(item)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                          selected
                            ? "bg-neutral-100 font-medium text-neutral-950 dark:bg-white/[0.08] dark:text-white"
                            : "text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-white/[0.04]"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="text-base leading-none" aria-hidden="true">
                            {item.flag}
                          </span>
                          <span className="truncate">{item.name}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
                          {item.dialCode}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Smooth animated min/max length progress bar */}
      <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-white/[0.06]">
        <motion.div
          animate={{ scaleX: progress }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "left center" }}
          className={cn(
            "h-full w-full transition-colors duration-200",
            isValid
              ? "bg-emerald-500"
              : isTooShort
                ? "bg-amber-400"
                : "bg-neutral-300 dark:bg-neutral-700"
          )}
        />
      </div>

      {/* Live validation message */}
      <div id={hintId} aria-live="polite" className="min-h-[16px]">
        <AnimatePresence mode="wait" initial={false}>
          {hitMaxHint ? (
            <motion.p
              key="max"
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              className="text-[11px] font-medium text-amber-600 dark:text-amber-400"
            >
              Maximum {maxLen} digits for {country.name}
            </motion.p>
          ) : isValid ? (
            <motion.p
              key="valid"
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400"
            >
              Valid · {country.dialCode} {digits}
            </motion.p>
          ) : isTooShort ? (
            <motion.p
              key="short"
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              className="text-[11px] text-amber-600 dark:text-amber-400"
            >
              Enter at least {minLen - length} more{" "}
              {minLen - length === 1 ? "digit" : "digits"} ({minLen} min)
            </motion.p>
          ) : (
            <motion.p
              key="idle"
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              className="text-[11px] text-neutral-400 dark:text-neutral-500"
            >
              {country.name} requires{" "}
              {minLen === maxLen ? `${maxLen} digits` : `${minLen}–${maxLen} digits`}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default PhoneInput;
