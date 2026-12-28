"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Calendar, Check, Link as LinkIcon, MapPin, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProfileCardStat {
  label: string;
  value: string | number;
}

export interface ProfileCardProps {
  /** Display name. Default: "Rishabh Bose" */
  name?: string;
  /** Username handle without or with @. Default: "@RishabhBose31" */
  handle?: string;
  /** Short bio paragraph. */
  bio?: string;
  /** Optional avatar image URL. */
  avatarUrl?: string;
  /** Fallback initials when no avatarUrl is provided. Default: "RB" */
  initials?: string;
  /** Show subtle verified checkmark next to name. Default: true */
  verified?: boolean;
  /** Optional location line. Default: "India" */
  location?: string;
  /** Optional website display label. Default: "boseui.site" */
  website?: string;
  /** Optional website URL. Default: "https://boseui.site" */
  websiteUrl?: string;
  /** Optional join date text. Default: "Joined 2024" */
  joined?: string;
  /** Compact metrics row rendered with tabular numerals. */
  stats?: ProfileCardStat[];
  /** Controlled following state. */
  following?: boolean;
  /** Initial following state when uncontrolled. Default: false */
  defaultFollowing?: boolean;
  /** Called when Follow/Following toggles. */
  onFollowChange?: (following: boolean) => void;
  /** Optional click handler for secondary Message action. */
  onMessage?: () => void;
  className?: string;
}

const DEFAULT_STATS: ProfileCardStat[] = [
  { label: "Components", value: 167 },
  { label: "Hooks", value: 81 },
  { label: "License", value: "MIT" },
];

export function ProfileCard({
  name = "Rishabh Bose",
  handle = "@RishabhBose31",
  bio = "Design engineer building open-source React components with Framer Motion and Tailwind CSS.",
  avatarUrl,
  initials = "RB",
  verified = true,
  location = "India",
  website = "boseui.site",
  websiteUrl = "https://boseui.site",
  joined = "Joined 2024",
  stats = DEFAULT_STATS,
  following: controlledFollowing,
  defaultFollowing = false,
  onFollowChange,
  onMessage,
  className,
}: ProfileCardProps) {
  const isControlled = controlledFollowing !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [internalFollowing, setInternalFollowing] = useState(defaultFollowing);

  const isFollowing = isControlled ? controlledFollowing : internalFollowing;

  const toggleFollow = () => {
    const next = !isFollowing;
    if (!isControlled) setInternalFollowing(next);
    onFollowChange?.(next);
  };

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={cn(
        "w-full max-w-sm overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      {/* Subtle monochrome cover band */}
      <div
        aria-hidden="true"
        className="relative h-20 w-full bg-neutral-100 dark:bg-neutral-900"
      >
        <div className="bg-dot-matrix absolute inset-0 opacity-60" />
      </div>

      {/* Body */}
      <div className="px-5 pb-5">
        {/* Avatar & primary actions — buttons stay cleanly below the cover band */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative -mt-8 h-16 w-16 shrink-0 overflow-hidden rounded-full border-4 border-white bg-neutral-950 dark:border-[#0d0d0f] dark:bg-white">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={`${name} avatar`}
                className="h-full w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-mono text-base font-semibold text-white dark:text-neutral-950">
                {initials}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 pt-3">
            {onMessage && (
              <button
                type="button"
                onClick={onMessage}
                className="inline-flex h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-neutral-700"
              >
                Message
              </button>
            )}

            <motion.button
              type="button"
              onClick={toggleFollow}
              aria-pressed={isFollowing}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              className={cn(
                "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-medium text-white shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0d0d0f]",
                isFollowing
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-rose-500 hover:bg-rose-600"
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isFollowing ? (
                  <motion.span
                    key="following"
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                    transition={{ duration: 0.12 }}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
                    <span>Following</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="follow"
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                    transition={{ duration: 0.12 }}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <UserPlus className="h-3.5 w-3.5 shrink-0" />
                    <span>Follow</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* Name & handle */}
        <div className="mt-3">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
              {name}
            </h3>
            {verified && (
              <BadgeCheck
                aria-label="Verified"
                className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400"
              />
            )}
          </div>
          <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
            {handle}
          </p>
        </div>

        {/* Bio */}
        {bio && (
          <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
            {bio}
          </p>
        )}

        {/* Metadata row */}
        {(location || website || joined) && (
          <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
            {location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0" />
                <span>{location}</span>
              </span>
            )}
            {website && (
              <a
                href={websiteUrl ?? `https://${website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-neutral-700 transition-colors hover:text-rose-600 dark:text-neutral-300 dark:hover:text-rose-400"
              >
                <LinkIcon className="h-3 w-3 shrink-0" />
                <span>{website}</span>
              </a>
            )}
            {joined && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 shrink-0" />
                <span>{joined}</span>
              </span>
            )}
          </div>
        )}

        {/* Stats row */}
        {stats.length > 0 && (
          <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-neutral-100 pt-3.5 dark:border-neutral-800/80">
            {stats.map((stat) => (
              <div key={stat.label} className="min-w-0">
                <dd className="font-mono text-sm font-semibold tabular-nums text-neutral-950 dark:text-white">
                  {stat.value}
                </dd>
                <dt className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        )}
      </div>
    </motion.article>
  );
}

export default ProfileCard;
