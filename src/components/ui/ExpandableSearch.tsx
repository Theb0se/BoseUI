"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ExpandableSearchProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
}

export function ExpandableSearch({
  placeholder = "Search…",
  onSearch,
  className,
}: ExpandableSearchProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    setQuery("");
    onSearch?.("");
    setOpen(false);
  };

  return (
    <motion.div
      layout
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 420, damping: 32 }
      }
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn(
        "inline-flex h-9 items-center overflow-hidden rounded-full border border-neutral-200 bg-white px-2.5 shadow-xs dark:border-neutral-800 dark:bg-[#0d0d0f]",
        open ? "border-neutral-400 dark:border-neutral-600" : "w-9 justify-center px-0",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open search"
        className="flex shrink-0 items-center justify-center text-neutral-600 transition-colors hover:text-neutral-950 focus-visible:outline-none dark:text-neutral-400 dark:hover:text-white"
      >
        <Search className="h-4 w-4" />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="ml-2 flex min-w-0 flex-1 items-center gap-1.5"
          >
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                onSearch?.(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") close();
              }}
              placeholder={placeholder}
              aria-label={placeholder}
              className="w-full min-w-0 bg-transparent text-xs text-neutral-950 placeholder:text-neutral-400 focus:outline-none dark:text-white dark:placeholder:text-neutral-500"
            />
            <button
              type="button"
              onClick={close}
              aria-label="Close search"
              className="rounded-full p-0.5 text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default ExpandableSearch;
