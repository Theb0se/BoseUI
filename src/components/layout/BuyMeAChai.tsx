"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/utils";

export interface BuyMeAChaiProps {
  variant?: "nav" | "sidebar" | "card" | "pill";
  className?: string;
}

function SteamingChaiCup({
  hovered,
  className,
}: {
  hovered: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0 overflow-visible", className)}
    >
      {/* Rising aromatic chai steam wisps */}
      <motion.path
        d="M8.5 6.5C8.5 5 9.8 4.6 9.6 3.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="text-amber-500 dark:text-amber-400"
        animate={
          reduceMotion
            ? undefined
            : hovered
              ? { y: [-0.5, -2.5, -0.5], opacity: [0.5, 1, 0.5] }
              : { y: [0, -1.2, 0], opacity: [0.35, 0.75, 0.35] }
        }
        transition={{ repeat: Infinity, duration: hovered ? 1.2 : 2.4, ease: "easeInOut" }}
      />
      <motion.path
        d="M12 6C12 4.3 13.3 3.9 13.1 2.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="text-rose-500 dark:text-rose-400"
        animate={
          reduceMotion
            ? undefined
            : hovered
              ? { y: [-0.8, -3, -0.8], opacity: [0.6, 1, 0.6] }
              : { y: [0, -1.5, 0], opacity: [0.4, 0.8, 0.4] }
        }
        transition={{
          repeat: Infinity,
          duration: hovered ? 1.1 : 2.2,
          delay: 0.25,
          ease: "easeInOut",
        }}
      />
      <motion.path
        d="M15.3 6.6C15.3 5.2 16.4 4.8 16.2 3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="text-amber-500 dark:text-amber-400"
        animate={
          reduceMotion
            ? undefined
            : hovered
              ? { y: [-0.4, -2.4, -0.4], opacity: [0.45, 0.95, 0.45] }
              : { y: [0, -1.1, 0], opacity: [0.3, 0.7, 0.3] }
        }
        transition={{
          repeat: Infinity,
          duration: hovered ? 1.3 : 2.6,
          delay: 0.45,
          ease: "easeInOut",
        }}
      />

      {/* Warm masala chai liquid top */}
      <path
        d="M5.5 9.5H16.5V10.8C16.5 10.8 15.8 12.2 11 12.2C6.2 12.2 5.5 10.8 5.5 10.8V9.5Z"
        className="fill-amber-400/70 dark:fill-amber-400/60"
      />

      {/* Cup body */}
      <path
        d="M5 9.5H17V14.2C17 17.4 14.3 19.75 11 19.75C7.7 19.75 5 17.4 5 14.2V9.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Cup handle */}
      <path
        d="M17 10.75H18.4C19.65 10.75 20.5 11.6 20.5 12.85C20.5 14.1 19.65 15 18.4 15H17"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Saucer line */}
      <path
        d="M6.5 21.25H15.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="opacity-60"
      />
    </svg>
  );
}

function CrossedCoffeeChaiLabel({
  compact = false,
  inverted = false,
}: {
  compact?: boolean;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-baseline gap-1 whitespace-nowrap">
      {!compact && <span>Buy me a</span>}
      <span
        className={cn(
          "relative inline-block font-normal",
          inverted
            ? "text-neutral-400 dark:text-neutral-500"
            : "text-neutral-400 dark:text-neutral-500"
        )}
      >
        <span>coffee</span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-2px] top-1/2 h-[1.5px] -rotate-6 rounded-full bg-rose-500 dark:bg-rose-400"
        />
      </span>
      <span className="relative inline-block font-semibold">
        <span
          className={cn(
            inverted
              ? "text-neutral-950"
              : "text-neutral-950 dark:text-white"
          )}
        >
          chai
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-amber-400/90 dark:bg-amber-400/80"
        />
      </span>
    </span>
  );
}

export function BuyMeAChai({
  variant = "pill",
  className,
}: BuyMeAChaiProps) {
  const [hovered, setHovered] = useState(false);

  if (variant === "nav") {
    return (
      <a
        href={SITE_CONFIG.author.buyMeAChai}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label="Buy me a chai (formerly buy me a coffee)"
        title="Buy me a coffee → chai"
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200/90 bg-white px-2.5 text-xs text-neutral-700 transition-colors hover:border-amber-300/80 hover:bg-amber-50/50 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/10 dark:hover:text-white dark:focus-visible:ring-rose-400 dark:focus-visible:ring-offset-[#0a0a0a]",
          className
        )}
      >
        <SteamingChaiCup
          hovered={hovered}
          className="text-neutral-700 dark:text-neutral-300"
        />
        <span className="hidden xl:inline-flex">
          <CrossedCoffeeChaiLabel compact />
        </span>
        <span className="font-medium text-neutral-900 dark:text-white xl:hidden">
          chai
        </span>
      </a>
    );
  }

  if (variant === "sidebar") {
    return (
      <a
        href={SITE_CONFIG.author.buyMeAChai}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "group flex w-full items-center justify-between gap-2 rounded-md border border-amber-200/90 bg-amber-50/60 px-2.5 py-2 text-xs text-neutral-800 transition-colors hover:border-amber-300 hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-neutral-200 dark:hover:border-amber-500/35 dark:hover:bg-amber-500/15",
          className
        )}
      >
        <span className="flex items-center gap-2">
          <SteamingChaiCup
            hovered={hovered}
            className="text-amber-700 dark:text-amber-300"
          />
          <CrossedCoffeeChaiLabel />
        </span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose-500 dark:text-neutral-500 dark:group-hover:text-rose-400" />
      </a>
    );
  }

  if (variant === "card") {
    return (
      <a
        href={SITE_CONFIG.author.buyMeAChai}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "group flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-white px-2.5 py-2 text-[11px] font-medium text-neutral-900 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
          className
        )}
      >
        <SteamingChaiCup hovered={hovered} className="h-3.5 w-3.5 text-neutral-800" />
        <CrossedCoffeeChaiLabel inverted />
        <ArrowUpRight className="h-3 w-3 shrink-0 text-neutral-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose-500" />
      </a>
    );
  }

  return (
    <a
      href={SITE_CONFIG.author.buyMeAChai}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group inline-flex items-center gap-2 rounded-lg border border-neutral-200/90 bg-white px-3 py-1.5 text-xs text-neutral-700 shadow-xs transition-all hover:border-amber-300/90 hover:bg-amber-50/50 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-amber-500/35 dark:hover:bg-amber-500/10 dark:hover:text-white",
        className
      )}
    >
      <SteamingChaiCup
        hovered={hovered}
        className="text-amber-700 dark:text-amber-300"
      />
      <CrossedCoffeeChaiLabel />
      <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose-500 dark:text-neutral-500 dark:group-hover:text-rose-400" />
    </a>
  );
}
