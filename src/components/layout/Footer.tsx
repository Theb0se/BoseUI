import React from "react";
import Link from "next/link";
import Image from "next/image";
import { BuyMeAChai } from "@/components/layout/BuyMeAChai";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-neutral-100 bg-white dark:border-neutral-800/80 dark:bg-[#0a0a0a]">
      {/* Bottom Scenic Horizon Layer with Smooth Atmospheric Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[340px] select-none sm:h-[400px] md:h-[460px]"
      >
        <Image
          src="/footer-cat.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[72%_82%] opacity-90 transition-opacity duration-300 sm:object-[center_80%] dark:opacity-75 dark:brightness-[0.82] dark:contrast-[1.06]"
        />
        {/* Smooth top-down fade into footer surface */}
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/90 via-40% to-transparent dark:from-[#0a0a0a] dark:via-[#0a0a0a]/92 dark:via-42% dark:to-[#0a0a0a]/15" />
        {/* Gentle radial vignette to keep focus anchored toward the horizon */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_80%,transparent_45%,rgba(255,255,255,0.45)_100%)] dark:bg-[radial-gradient(ellipse_at_70%_80%,transparent_40%,rgba(10,10,10,0.65)_100%)]" />
        {/* Soft bottom lip blend */}
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/25 to-transparent dark:from-[#0a0a0a]/55 dark:to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1600px] px-4 pb-44 pt-12 sm:px-6 sm:pb-52 md:pb-64 md:pt-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Brand Statement */}
          <div className="md:col-span-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-sans text-base font-medium tracking-tighter text-neutral-950 transition-opacity hover:opacity-85 dark:text-white"
            >
              <Image
                src="/boseui-logo.png"
                alt="BoseUI Logo"
                width={22}
                height={22}
                className="h-[22px] w-[22px] rounded object-contain dark:invert"
              />
              <span>{SITE_CONFIG.name}</span>
            </Link>

            <p className="mt-4 max-w-sm font-sans text-xl font-semibold leading-snug tracking-tight text-neutral-900 dark:text-neutral-100 sm:text-2xl">
              Kinetic React primitives you copy, tune, and own.
            </p>

            <p className="mt-3 max-w-sm text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Free for personal and commercial use under the{" "}
              <span className="font-medium text-neutral-700 dark:text-neutral-300">
                {SITE_CONFIG.license}
              </span>{" "}
              license. Built by{" "}
              <a
                href={SITE_CONFIG.author.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-950 dark:decoration-neutral-700 dark:hover:text-white"
              >
                {SITE_CONFIG.author.name}
              </a>
              .
            </p>

            <div className="mt-5">
              <BuyMeAChai variant="pill" />
            </div>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 md:col-span-6 md:justify-self-end md:gap-16">
            <div>
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
                Library
              </div>
              <ul className="mt-3.5 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
                <li>
                  <Link
                    href="/components"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    Components
                  </Link>
                </li>
                <li>
                  <Link
                    href="/hooks"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    React Hooks
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tools"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    Developer Tools
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    Documentation
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    Engineering Blog
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
                Project
              </div>
              <ul className="mt-3.5 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
                <li>
                  <Link
                    href="/about"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link
                    href="/changelog"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    Changelog
                  </Link>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.author.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <Link
                    href="/llms.txt"
                    className="font-mono text-[11px] transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    llms.txt
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-neutral-200/70 pt-6 text-xs text-neutral-600 dark:border-neutral-800/80 dark:text-neutral-400 sm:flex-row sm:items-center">
          <span>© 2026 {SITE_CONFIG.name}</span>
          <span className="font-mono text-[11px]">
            {SITE_CONFIG.tagline}
          </span>
        </div>
      </div>
    </footer>
  );
}
