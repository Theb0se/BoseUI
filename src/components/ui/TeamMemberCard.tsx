"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Github, Linkedin, Mail, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export type MemberStatus = "online" | "away" | "busy" | "offline";

export interface TeamMemberCardProps {
  /** Full display name. Default: "Ananya Verma" */
  name?: string;
  /** Job title or role. Default: "Staff Design Engineer" */
  role?: string;
  /** Optional team or department tag. Default: "Design Systems" */
  department?: string;
  /** Optional city/timezone line. Default: "Bengaluru · IST" */
  location?: string;
  /** Short one- or two-line bio. */
  bio?: string;
  /** Optional avatar image URL. */
  avatarUrl?: string;
  /** Fallback initials when no avatarUrl is provided. Default: "AV" */
  initials?: string;
  /** Presence status indicator. Default: "online" */
  status?: MemberStatus;
  /** Optional skill/focus tags. */
  skills?: string[];
  /** Optional contact email address. */
  email?: string;
  /** Optional GitHub profile URL. */
  githubUrl?: string;
  /** Optional LinkedIn profile URL. */
  linkedinUrl?: string;
  className?: string;
}

const STATUS_META: Record<MemberStatus, { label: string; dot: string }> = {
  online: { label: "Available", dot: "bg-emerald-500" },
  away: { label: "Away", dot: "bg-amber-500" },
  busy: { label: "In focus", dot: "bg-rose-500" },
  offline: { label: "Offline", dot: "bg-neutral-400" },
};

const DEFAULT_SKILLS = ["React", "TypeScript", "Motion"];

export function TeamMemberCard({
  name = "Ananya Verma",
  role = "Staff Design Engineer",
  department = "Design Systems",
  location = "Bengaluru · IST",
  bio = "Maintains core interaction patterns, accessibility audits, and component documentation.",
  avatarUrl,
  initials = "AV",
  status = "online",
  skills = DEFAULT_SKILLS,
  email = "ananya@example.com",
  githubUrl = "https://github.com",
  linkedinUrl = "https://linkedin.com",
  className,
}: TeamMemberCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const statusInfo = STATUS_META[status];

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={cn(
        "group flex w-full max-w-sm flex-col rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700",
        className
      )}
    >
      {/* Top: Avatar + Name/Role + Department */}
      <div className="flex items-start gap-3.5">
        <div className="relative h-14 w-14 shrink-0">
          <div className="h-full w-full overflow-hidden rounded-full bg-neutral-950 dark:bg-white">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={`${name} portrait`}
                className="h-full w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-mono text-sm font-semibold text-white dark:text-neutral-950">
                {initials}
              </span>
            )}
          </div>

          <span
            title={statusInfo.label}
            aria-label={statusInfo.label}
            className={cn(
              "absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-[#0d0d0f]",
              statusInfo.dot
            )}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <h3 className="truncate text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
              {name}
            </h3>
            {department && (
              <span className="shrink-0 rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-[10px] font-medium text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
                {department}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-neutral-600 dark:text-neutral-400">
            {role}
          </p>
          {location && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-500">
              <MapPin className="h-3 w-3 shrink-0" />
              <span>{location}</span>
            </p>
          )}
        </div>
      </div>

      {/* Bio */}
      {bio && (
        <p className="mt-4 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
          {bio}
        </p>
      )}

      {/* Focus tags */}
      {skills.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-neutral-200/80 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-400"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Footer: availability label + contact links */}
      <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3.5 dark:border-neutral-800/80">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
          <span
            aria-hidden="true"
            className={cn("h-1.5 w-1.5 rounded-full", statusInfo.dot)}
          />
          <span>{statusInfo.label}</span>
        </span>

        <div className="flex items-center gap-1">
          {email && (
            <a
              href={`mailto:${email}`}
              aria-label={`Email ${name}`}
              className="flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" />
            </a>
          )}
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${name} on GitHub`}
              className="flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <Github className="h-3.5 w-3.5" />
            </a>
          )}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${name} on LinkedIn`}
              className="flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <Linkedin className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default TeamMemberCard;
