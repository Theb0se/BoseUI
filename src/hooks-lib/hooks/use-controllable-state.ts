"use client";

import { useCallback, useState } from "react";

export interface UseControllableStateOptions<T> {
  /** Controlled value; when defined, external state drives the hook. */
  value?: T;
  /** Initial value when running in uncontrolled mode. */
  defaultValue: T;
  /** Callback fired whenever the value changes in either mode. */
  onChange?: (next: T) => void;
}

/**
 * Supports both controlled (`value` + `onChange`) and uncontrolled (`defaultValue`)
 * component state patterns with a single unified `[state, setState]` API.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): [
  T,
  (next: T | ((prev: T) => T)) => void,
] {
  const [internalValue, setInternalValue] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(currentValue)
          : next;

      if (!isControlled) {
        setInternalValue(resolved);
      }
      onChange?.(resolved);
    },
    [currentValue, isControlled, onChange]
  );

  return [currentValue, setValue];
}
