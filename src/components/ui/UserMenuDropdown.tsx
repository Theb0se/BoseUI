"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogOut, Settings, User } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UserMenuDropdownProps {
  name?: string;
  email?: string;
  initials?: string;
  className?: string;
}

const MENU_ITEMS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "signout", label: "Sign out", icon: LogOut, danger: true },
] as const;

export function UserMenuDropdown({
  name = "Rishabh Bose",
  email = "rishabh@boseui.site",
  initials = "RB",
  className,
}: UserMenuDropdownProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const highlightId = useId();

  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open account menu"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-neutral-950 font-mono text-xs font-semibold text-white transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-neutral-700 dark:bg-white dark:text-neutral-950 dark:focus-visible:ring-offset-[#0a0a0a]"
      >
        {initials}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            onMouseLeave={() => setHovered(null)}
            className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg dark:border-neutral-800 dark:bg-[#0d0d0f]"
          >
            <div className="border-b border-neutral-100 px-2.5 py-2 dark:border-neutral-800/80">
              <p className="truncate text-xs font-semibold text-neutral-950 dark:text-white">
                {name}
              </p>
              <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                {email}
              </p>
            </div>

            <div className="mt-1 space-y-0.5">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const isDanger = "danger" in item && item.danger;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onMouseEnter={() => setHovered(item.id)}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "relative z-10 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                      isDanger
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-neutral-800 dark:text-neutral-200"
                    )}
                  >
                    {hovered === item.id && (
                      <motion.span
                        layoutId={`user-menu-hover-${highlightId}`}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 460, damping: 32 }
                        }
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-0 -z-10 rounded-lg",
                          isDanger
                            ? "bg-rose-50 dark:bg-rose-950/35"
                            : "bg-neutral-100 dark:bg-neutral-800/80"
                        )}
                      />
                    )}
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default UserMenuDropdown;
