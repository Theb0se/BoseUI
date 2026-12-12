import React from "react";
import Link from "next/link";
import Image from "next/image";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white py-8 dark:border-neutral-800 dark:bg-black">
      <div className="mx-auto flex max-w-[1100px] flex-col items-start justify-between gap-4 px-4 text-xs text-neutral-500 dark:text-neutral-400 sm:flex-row sm:items-center sm:px-6">
        {/* Left: Logo + short description */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-neutral-950 transition-colors hover:text-neutral-700 dark:text-white dark:hover:text-neutral-300"
          >
            <Image
              src="/favicon.svg"
              alt={SITE_CONFIG.name}
              width={18}
              height={18}
              className="h-4 w-4 rounded object-contain dark:invert"
            />
            <span>{SITE_CONFIG.name}</span>
          </Link>
          <span className="text-neutral-300 dark:text-neutral-700">·</span>
          <span>{SITE_CONFIG.tagline}.</span>
        </div>

        {/* Right: Links + Made by attribution */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/components" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
            Components
          </Link>
          <Link href="/hooks" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
            Hooks
          </Link>
          <Link href="/tools" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
            Tools
          </Link>
          <Link href="/docs" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
            Docs
          </Link>
          <Link href="/blog" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
            Blog
          </Link>
          <Link href="/about" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
            About
          </Link>
          <Link href="/changelog" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
            Changelog
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
            Terms
          </Link>
          <a
            href={SITE_CONFIG.author.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-neutral-950 dark:hover:text-white"
          >
            GitHub
          </a>
          <Link
            href="/llms.txt"
            className="font-mono text-[11px] transition-colors hover:text-neutral-950 dark:hover:text-white"
          >
            llms.txt
          </Link>
          <span className="text-neutral-300 dark:text-neutral-700">·</span>
          <span>
            Made by{" "}
            <a
              href={SITE_CONFIG.author.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-neutral-950 hover:underline dark:text-white"
            >
              {SITE_CONFIG.author.name}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
