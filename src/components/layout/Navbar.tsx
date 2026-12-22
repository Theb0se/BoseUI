"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import { Search, Github, Menu, X } from "lucide-react";
import { useCommandPalette } from "@/components/layout/CommandPalette";
import { useTheme } from "@/components/layout/ThemeProvider";
import { AnimatedThemeToggler } from "@/components/ui/AnimatedThemeToggler";
import { BuyMeAChai } from "@/components/layout/BuyMeAChai";
import { GitHubStarsCount } from "@/components/layout/GitHubStarsCount";
import { cn, SITE_CONFIG } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/components", label: "Components" },
  { href: "/hooks", label: "Hooks" },
  { href: "/tools", label: "Tools" },
  { href: "/docs", label: "Docs" },
  { href: "/blog", label: "Blog" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-rose-400 dark:focus-visible:ring-offset-[#0a0a0a]";

export function Navbar() {
  const pathname = usePathname();
  const { openPalette } = useCommandPalette();
  const { theme, setTheme } = useTheme();
  const [shortcut, setShortcut] = useState("⌘K");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const isHome = pathname === "/";

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 16;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  useEffect(() => {
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      setScrolled(window.scrollY > 16);
    }
  }, [pathname]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (
      typeof navigator !== "undefined" &&
      !/Mac|iPhone|iPad/i.test(navigator.userAgent)
    ) {
      setShortcut("Ctrl + K");
    }
  }, []);

  const nextTheme = theme === "dark" ? "light" : "dark";
  const showChrome = !isHome || scrolled || mobileMenuOpen;
  const modeVarient = theme === "dark" ? "wipe-down" : "wipe-up";

  return (
    <header
      className={cn(
        "top-0 z-40 w-full",
        isHome ? "fixed inset-x-0" : "sticky"
      )}
    >
      {/* Smooth Framer Motion backdrop + bottom border */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: showChrome ? 1 : 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.28,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="pointer-events-none absolute inset-0 border-b border-neutral-200/80 bg-white/85 backdrop-blur-xl dark:border-neutral-800/80 dark:bg-[#0a0a0a]/85"
      />

      <div className="relative z-10 mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-4 md:gap-5 md:px-6">
        {/* Left: Kinetic Brand Mark + Wordmark + Navigation */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            aria-label="BoseUI Home"
            className={cn(
              "group flex items-center gap-2 rounded-md py-1 transition-opacity hover:opacity-90",
              focusRing
            )}
          >
            <Image
              src="/boseui-logo.png"
              alt="BoseUI Logo"
              width={22}
              height={22}
              priority
              className="h-[22px] w-[22px] rounded object-contain transition-transform duration-300 ease-out group-hover:scale-105 dark:invert"
            />
            <span className="font-sans text-base font-medium tracking-tighter text-neutral-950 dark:text-white md:text-sm">
              {SITE_CONFIG.name}
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-5 md:flex"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded py-1 text-[13px] transition-colors",
                    focusRing,
                    isActive
                      ? "font-medium text-neutral-950 dark:text-white"
                      : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-rose-500 dark:bg-rose-400"
                    />
                  )}
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center: Search Trigger (Desktop) */}
        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <button
            type="button"
            onClick={openPalette}
            aria-label="Search components, hooks, and tools"
            className={cn(
              "flex h-8 w-full max-w-sm items-center gap-2 rounded-lg border border-neutral-200/80 bg-neutral-50/70 px-3 text-xs text-neutral-400 transition-colors hover:border-neutral-300 hover:bg-white hover:text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-neutral-500 dark:hover:border-neutral-700 dark:hover:bg-neutral-900 dark:hover:text-neutral-300",
              focusRing
            )}
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-rose-500 dark:text-rose-400" />
            <span className="truncate">Search components, hooks…</span>
            <kbd className="ml-auto shrink-0 rounded border border-neutral-200/80 bg-white px-1.5 py-0.5 font-mono text-[10px] leading-none text-neutral-400 dark:border-neutral-700/80 dark:bg-neutral-800 dark:text-neutral-400">
              {shortcut}
            </kbd>
          </button>
        </div>

        {/* Right: Compact Search (md), GitHub Split Pill, Theme Toggle, Mobile Menu */}
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {/* Compact Search Trigger (< lg) */}
          <button
            type="button"
            onClick={openPalette}
            aria-label="Search components, hooks, and tools"
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200/80 bg-neutral-50/70 px-2.5 text-xs text-neutral-500 transition-colors hover:border-neutral-300 hover:bg-white hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-white lg:hidden",
              focusRing
            )}
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-rose-500 dark:text-rose-400" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-neutral-200 bg-white px-1 py-0.5 font-mono text-[10px] leading-none text-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 sm:inline-block">
              {shortcut}
            </kbd>
          </button>

          {/* GitHub Split Pill (Craft Bench style) */}
          <a
            href={SITE_CONFIG.author.repo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="BoseUI on GitHub"
            title="View BoseUI on GitHub"
            className={cn(
              "inline-flex h-8 items-center overflow-hidden rounded-lg border border-neutral-200/90 bg-white text-xs text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-50/60 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-900",
              focusRing
            )}
          >
            <span className="flex items-center gap-1.5 px-2.5 font-medium">
              <Github className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden xs:inline sm:inline">GitHub</span>
            </span>
            <span
              aria-hidden="true"
              className="h-4 w-px bg-neutral-200/80 dark:bg-neutral-800"
            />
            <span className="flex items-center gap-1 px-2 font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
              <GitHubStarsCount showIcon fallback="—" />
            </span>
          </a>

          {/* Buy me a chai */}
          <BuyMeAChai variant="nav" className="hidden sm:inline-flex" />

          {/* Animated Theme Toggle */}
          <AnimatedThemeToggler
            theme={theme}
            onThemeChange={setTheme}
            variant={modeVarient}
            duration={950}
            size="sm"
            glow={false}
            aria-label={`Switch to ${nextTheme} mode`}
            title={`Switch to ${nextTheme} mode`}
            className={cn(
              "!h-8 !w-8 rounded-lg border-neutral-200/90 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-white",
              focusRing
            )}
          />

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200/90 bg-white text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 md:hidden",
              focusRing
            )}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="relative z-10 max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-b border-neutral-200 bg-white px-4 py-4 dark:border-neutral-800 dark:bg-[#0a0a0a] md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-900 dark:text-white"
                      : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900/60 dark:hover:text-white"
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-rose-500 dark:bg-rose-400"
                    />
                  )}
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <div className="pt-2">
              <BuyMeAChai variant="sidebar" />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
