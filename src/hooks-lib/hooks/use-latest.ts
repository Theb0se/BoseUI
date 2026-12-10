"use client";

import { useEffect, useRef, type MutableRefObject } from "react";

/**
 * Returns a mutable ref whose `.current` property always holds the latest value,
 * preventing stale closures inside effects, timers, and event listeners.
 */
export function useLatest<T>(value: T): Readonly<MutableRefObject<T>> {
  const ref = useRef<T>(value);

  useEffect(() => {
    ref.current = value;
  });

  return ref;
}
