"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export interface SponsorItem {
  id: string;
  name: string;
  description: string;
  href: string;
  /** Image URL for the sponsor logo (e.g. favicon or PNG/SVG). */
  logoUrl?: string;
  /** Monogram fallback shown when logoUrl is omitted. */
  logo?: string;
  /** ISO date string (YYYY-MM-DD or full ISO). After this time the slot reverts to open. */
  expiresAt?: string;
  available?: boolean;
}

const SPONSORS: SponsorItem[] = [
  {
    id: "hisably",
    name: "Hisably",
    description: "Everything you need. Right in your browser.",
    href: "https://hisably.site",
    logoUrl: "https://hisably.site/ico/favicon.ico",
    logo: "H",
    // Set an ISO date to auto-hide after expiration, e.g. "2027-01-28T23:59:59Z"
    expiresAt: undefined,
  },
  {
    id: "slot-2",
    name: "Your brand",
    description: "Claim this slot.",
    href: `mailto:${SITE_CONFIG.author.email}?subject=${encodeURIComponent("BoseUI Sponsor Slot #2")}`,
    available: true,
  },
  {
    id: "slot-3",
    name: "Your brand",
    description: "Claim this slot.",
    href: `mailto:${SITE_CONFIG.author.email}?subject=${encodeURIComponent("BoseUI Sponsor Slot #3")}`,
    available: true,
  },
  {
    id: "slot-4",
    name: "Your brand",
    description: "Claim this slot.",
    href: `mailto:${SITE_CONFIG.author.email}?subject=${encodeURIComponent("BoseUI Sponsor Slot #4")}`,
    available: true,
  },
];

function isSponsorExpired(sponsor: SponsorItem, nowMs: number | null): boolean {
  if (!sponsor.expiresAt || nowMs === null) return false;
  const expiry = new Date(sponsor.expiresAt).getTime();
  if (Number.isNaN(expiry)) return false;
  return nowMs >= expiry;
}

export function SponsorsSection() {
  // Evaluated on client after mount so expiration works even on statically built pages
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  return (
    <section aria-labelledby="sponsors-heading">
      <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-neutral-200/80 pb-3 dark:border-neutral-800/80">
        <h2
          id="sponsors-heading"
          className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-[#8E8E96]"
        >
          Sponsors
        </h2>
        <a
          href={`mailto:${SITE_CONFIG.author.email}?subject=${encodeURIComponent("BoseUI Sponsorship")}`}
          className="text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:text-[#8E8E96] dark:hover:text-[#EDEDEF] dark:focus-visible:ring-white"
        >
          Become a sponsor →
        </a>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SPONSORS.map((sponsor, idx) => {
          const expired = isSponsorExpired(sponsor, nowMs);
          const showOpenSlot = sponsor.available || expired;

          if (showOpenSlot) {
            const slotNumber = idx + 1;
            const mailHref = `mailto:${SITE_CONFIG.author.email}?subject=${encodeURIComponent(`BoseUI Sponsor Slot #${slotNumber}`)}`;

            return (
              <a
                key={sponsor.id}
                href={sponsor.available ? sponsor.href : mailHref}
                className="group flex flex-col items-start rounded-xl border border-dashed border-neutral-200 bg-transparent p-3.5 text-left transition-colors hover:border-neutral-400 hover:bg-neutral-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:border-white/[0.1] dark:hover:border-white/[0.25] dark:hover:bg-white/[0.02] dark:focus-visible:ring-white"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-dashed border-neutral-300 text-xs font-medium text-neutral-400 dark:border-white/[0.18] dark:text-[#8E8E96]"
                  >
                    +
                  </span>
                  <span className="text-sm font-medium text-neutral-500 group-hover:text-neutral-900 dark:text-[#8E8E96] dark:group-hover:text-[#EDEDEF]">
                    Your brand
                  </span>
                </div>
                <p className="mt-2 text-xs leading-snug text-neutral-400 dark:text-[#8E8E96]/75">
                  Email to claim this slot.
                </p>
              </a>
            );
          }

          return (
            <a
              key={sponsor.id}
              href={sponsor.href}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="group flex flex-col items-start rounded-xl border border-neutral-200 bg-white p-3.5 text-left transition-colors hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:border-white/[0.12] dark:bg-[#111113] dark:hover:border-white/[0.24] dark:hover:bg-white/[0.04] dark:focus-visible:ring-white"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {sponsor.logoUrl ? (
                    <img
                      src={sponsor.logoUrl}
                      alt={`${sponsor.name} logo`}
                      width={28}
                      height={28}
                      loading="lazy"
                      className="h-7 w-7 shrink-0 rounded-lg object-contain"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-950 text-xs font-bold text-white dark:bg-white dark:text-neutral-950"
                    >
                      {sponsor.logo ?? sponsor.name.charAt(0)}
                    </span>
                  )}
                  <span className="text-sm font-semibold tracking-tight text-neutral-950 dark:text-[#EDEDEF]">
                    {sponsor.name}
                  </span>
                </div>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neutral-700 dark:group-hover:text-white"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-xs leading-snug text-neutral-500 dark:text-[#8E8E96]">
                {sponsor.description}
              </p>
            </a>
          );
        })}
      </div>
    </section>
  );
}
