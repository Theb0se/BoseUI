"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BuyMeAChai } from "@/components/layout/BuyMeAChai";
import { cn } from "@/lib/utils";

export interface TocItem {
  id: string;
  label: string;
}

export interface TocActionLink {
  href: string;
  label: string;
  icon?: React.ReactNode;
  external?: boolean;
}

export interface TableOfContentsSidebarProps {
  items: TocItem[];
  secondaryLinks?: TocActionLink[];
  secondaryTitle?: string;
}

export function TableOfContentsSidebar({
  items,
  secondaryLinks,
  secondaryTitle = "Resources",
}: TableOfContentsSidebarProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-80px 0px -65% 0px",
        threshold: 0.05,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [items]);

  return (
    <aside
      aria-label="Table of contents"
      className="hidden w-64 shrink-0 border-l border-neutral-100 bg-white dark:border-neutral-800/80 dark:bg-[#0a0a0a] xl:block 2xl:w-72"
    >
      <div className="sticky top-14 flex h-[calc(100dvh-3.5rem)] flex-col justify-between overflow-hidden">
        {/* Scrollable TOC body */}
        <div className="scrollbar-hover min-h-0 flex-1 overflow-y-auto px-6 py-8">
          <div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase dark:text-neutral-500">
              On this
            </div>
            <div className="relative inline-block font-sans text-base font-semibold leading-tight tracking-tight text-neutral-950 dark:text-white">
              <span>page</span>
              <svg
                viewBox="0 0 60 8"
                fill="none"
                aria-hidden="true"
                className="mt-0.5 h-2 w-12 text-amber-300 dark:text-amber-400/75"
              >
                <path
                  d="M1 5.5C6.5 1.5 11.5 1.5 16.5 5C21.5 8.5 26.5 1.5 32 4.5C37.5 7.5 42.5 2 48 4.5C52 6.3 55.5 4.2 59 3"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <ul className="mt-5 space-y-2 border-l border-neutral-100 dark:border-neutral-800/80">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id} className="relative">
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -left-px top-0.5 bottom-0.5 w-0.5 rounded-full bg-rose-500 dark:bg-rose-400"
                    />
                  )}
                  <a
                    href={`#${item.id}`}
                    onClick={() => setActiveId(item.id)}
                    className={cn(
                      "block pl-3.5 text-xs leading-snug transition-colors",
                      isActive
                        ? "font-medium text-neutral-950 dark:text-white"
                        : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {secondaryLinks && secondaryLinks.length > 0 && (
            <div className="mt-8 border-t border-neutral-100 pt-6 dark:border-neutral-800/80">
              <div className="font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase dark:text-neutral-500">
                {secondaryTitle}
              </div>
              <ul className="mt-3 space-y-2 border-l border-neutral-100 pl-3.5 text-xs dark:border-neutral-800/80">
                {secondaryLinks.map((link) => (
                  <li key={link.href}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                      >
                        {link.icon}
                        <span>{link.label}</span>
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="inline-flex items-center gap-1.5 text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                      >
                        {link.icon}
                        <span>{link.label}</span>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sticky Bottom Chai Support Card (Craft Bench pattern) */}
        <div className="shrink-0 border-t border-neutral-100 px-6 py-5 dark:border-neutral-800/80">
          <div className="rounded-lg border border-neutral-900 bg-neutral-900 p-4 text-white dark:border-neutral-800 dark:bg-neutral-900/90">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[9px] tracking-[0.14em] text-neutral-400 uppercase">
                support boseui
              </span>
              <span className="inline-flex h-[15px] items-center rounded-sm bg-rose-500 px-1.5 font-sans text-[8px] font-semibold tracking-wide text-white uppercase">
                Chai
              </span>
            </div>
            <p className="mt-2 font-sans text-sm font-semibold leading-snug tracking-tight text-white">
              Crafted on spring physics &amp; cutting chai
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-neutral-400">
              Free &amp; MIT licensed. If BoseUI saved you hours, fuel the next release.
            </p>
            <BuyMeAChai variant="card" className="mt-3.5" />
          </div>
        </div>
      </div>
    </aside>
  );
}
