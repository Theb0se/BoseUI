"use client";

import React, {
  forwardRef,
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Disc3,
  ListMusic,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  /** Track length in seconds */
  durationSeconds: number;
  /** Optional custom cover image path/URL */
  coverImage?: string;
  /** Accent palette used when built-in geometric vinyl artwork renders */
  accent?: "emerald" | "amber" | "sky" | "rose";
}

export type StudioMusicPlayerProps = Readonly<
  {
    /** Playlist tracks rendered inside the player and expandable queue */
    tracks?: readonly MusicTrack[];
    /** Initial track index on mount. Default: 0 */
    initialTrackIndex?: number;
    /** Whether playback starts active. Default: true */
    defaultPlaying?: boolean;
    /** Start in compact now-playing dock bar mode. Default: false */
    defaultCompact?: boolean;
    /** Open the track queue drawer initially. Default: false */
    defaultQueueOpen?: boolean;
    /** Callback fired whenever active track changes */
    onTrackChange?: (track: MusicTrack, index: number) => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "title">
>;

const DEFAULT_TRACKS: readonly MusicTrack[] = [
  {
    id: "midnight-horizon",
    title: "Midnight Horizon",
    artist: "Kaito Watanabe",
    album: "Night Studies",
    durationSeconds: 222,
    accent: "emerald",
  },
  {
    id: "velvet-telemetry",
    title: "Velvet Telemetry",
    artist: "Nadia Solis",
    album: "Analog Sessions",
    durationSeconds: 200,
    accent: "amber",
  },
  {
    id: "harbor-static",
    title: "Harbor Static",
    artist: "Soren Lind",
    album: "Nordic Tape II",
    durationSeconds: 215,
    accent: "sky",
  },
  {
    id: "amber-frequency",
    title: "Amber Frequency",
    artist: "Mina Park",
    album: "Mono Room",
    durationSeconds: 188,
    accent: "rose",
  },
];

const ACCENT_STYLES: Record<
  NonNullable<MusicTrack["accent"]>,
  { sleeve: string; disc: string; dot: string; bar: string }
> = {
  emerald: {
    sleeve: "from-emerald-500/20 via-teal-500/10 to-neutral-900/5 dark:to-black",
    disc: "text-emerald-500",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
  },
  amber: {
    sleeve: "from-amber-500/20 via-orange-500/10 to-neutral-900/5 dark:to-black",
    disc: "text-amber-500",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
  },
  sky: {
    sleeve: "from-sky-500/20 via-blue-500/10 to-neutral-900/5 dark:to-black",
    disc: "text-sky-500",
    dot: "bg-sky-500",
    bar: "bg-sky-500",
  },
  rose: {
    sleeve: "from-rose-500/20 via-orange-400/10 to-neutral-900/5 dark:to-black",
    disc: "text-rose-500",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
  },
};

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function EqualizerBars({
  playing,
  colorClass,
  reducedMotion,
}: {
  playing: boolean;
  colorClass: string;
  reducedMotion: boolean | null;
}) {
  const heights = [0.45, 0.9, 0.65, 0.8];
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      {heights.map((factor, idx) => (
        <motion.span
          key={idx}
          className={cn("w-[2.5px] rounded-full", colorClass)}
          animate={
            playing && !reducedMotion
              ? {
                  height: [
                    `${Math.round(factor * 14)}px`,
                    `${Math.max(4, Math.round((1.15 - factor) * 14))}px`,
                    `${Math.round(factor * 14)}px`,
                  ],
                }
              : { height: playing ? `${Math.round(factor * 12)}px` : "4px" }
          }
          transition={
            playing && !reducedMotion
              ? {
                  duration: 0.65 + idx * 0.12,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </span>
  );
}

export const StudioMusicPlayer = forwardRef<
  HTMLDivElement,
  StudioMusicPlayerProps
>(
  (
    {
      className,
      tracks = DEFAULT_TRACKS,
      initialTrackIndex = 0,
      defaultPlaying = true,
      defaultCompact = false,
      defaultQueueOpen = false,
      onTrackChange,
      ...props
    },
    ref
  ) => {
    const shouldReduceMotion = useReducedMotion();
    const safeTracks = tracks.length > 0 ? tracks : DEFAULT_TRACKS;
    const clampedInitial = Math.min(
      Math.max(0, initialTrackIndex),
      safeTracks.length - 1
    );

    const [trackIndex, setTrackIndex] = useState(clampedInitial);
    const [playing, setPlaying] = useState(defaultPlaying);
    const [elapsed, setElapsed] = useState(() =>
      Math.round((safeTracks[clampedInitial]?.durationSeconds ?? 180) * 0.36)
    );
    const [compact, setCompact] = useState(defaultCompact);
    const [queueOpen, setQueueOpen] = useState(defaultQueueOpen);

    const currentTrack = safeTracks[trackIndex] ?? safeTracks[0];
    const palette = ACCENT_STYLES[currentTrack.accent ?? "emerald"];
    const duration = Math.max(1, currentTrack.durationSeconds);
    const progressPct = Math.min(100, Math.max(0, (elapsed / duration) * 100));

    useEffect(() => {
      if (!playing) return;
      const timer = window.setInterval(() => {
        setElapsed((prev) => {
          if (prev + 1 >= duration) {
            const nextIdx = (trackIndex + 1) % safeTracks.length;
            setTrackIndex(nextIdx);
            onTrackChange?.(safeTracks[nextIdx], nextIdx);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
      return () => window.clearInterval(timer);
    }, [duration, onTrackChange, playing, safeTracks, trackIndex]);

    const selectTrack = (nextIdx: number) => {
      const normalized =
        ((nextIdx % safeTracks.length) + safeTracks.length) % safeTracks.length;
      setTrackIndex(normalized);
      setElapsed(0);
      setPlaying(true);
      onTrackChange?.(safeTracks[normalized], normalized);
    };

    const handleScrub = (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextElapsed = Number(event.target.value);
      setElapsed(Math.min(duration, Math.max(0, nextElapsed)));
    };

    return (
      <div
        ref={ref}
        data-slot="studio-music-player"
        className={cn(
          "w-full max-w-[360px] overflow-hidden rounded-2xl border border-neutral-200/90 bg-white text-neutral-950 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.08)] dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50 dark:shadow-[0_16px_36px_-14px_rgba(0,0,0,0.65)]",
          className
        )}
        {...props}
      >
        <AnimatePresence mode="wait" initial={false}>
          {compact ? (
            /* ── Compact Now-Playing Bar Mode ── */
            <motion.div
              key="compact-bar"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 380, damping: 30 }
              }
              className="p-3"
            >
              <div className="flex items-center gap-3">
                {/* Spinning Mini Disc */}
                <div
                  className={cn(
                    "relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-gradient-to-br dark:border-neutral-800",
                    palette.sleeve
                  )}
                >
                  {currentTrack.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentTrack.coverImage}
                      alt={currentTrack.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <motion.div
                      animate={
                        playing && !shouldReduceMotion ? { rotate: 360 } : undefined
                      }
                      transition={
                        playing && !shouldReduceMotion
                          ? { duration: 6, repeat: Infinity, ease: "linear" }
                          : undefined
                      }
                    >
                      <Disc3 className={cn("h-5 w-5", palette.disc)} aria-hidden="true" />
                    </motion.div>
                  )}
                </div>

                {/* Title & Artist */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-neutral-950 dark:text-white">
                    {currentTrack.title}
                  </p>
                  <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                    {currentTrack.artist}
                  </p>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous track"
                    onClick={() => selectTrack(trackIndex - 1)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                    aria-label={playing ? "Pause" : "Play"}
                    onClick={() => setPlaying((prev) => !prev)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-neutral-950 text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                  >
                    {playing ? (
                      <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    )}
                  </motion.button>

                  <button
                    type="button"
                    aria-label="Next track"
                    onClick={() => selectTrack(trackIndex + 1)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-label="Expand player"
                    onClick={() => setCompact(false)}
                    className="ml-0.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Slim live progress hairline */}
              <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-neutral-200/80 dark:bg-neutral-800">
                <motion.div
                  className={cn("h-full rounded-full", palette.bar)}
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={
                    shouldReduceMotion ? { duration: 0 } : { duration: 0.25 }
                  }
                />
              </div>
            </motion.div>
          ) : (
            /* ── Full Deck + Expandable Queue Mode ── */
            <motion.div
              key="expanded-deck"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 360, damping: 28 }
              }
            >
              {/* Artwork Header Bay */}
              <div
                className={cn(
                  "relative flex items-center gap-3.5 border-b border-neutral-200/80 bg-gradient-to-br p-4 dark:border-neutral-800/80",
                  palette.sleeve
                )}
              >
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200/90 bg-white/90 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                  {currentTrack.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentTrack.coverImage}
                      alt={currentTrack.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <motion.div
                      animate={
                        playing && !shouldReduceMotion ? { rotate: 360 } : undefined
                      }
                      transition={
                        playing && !shouldReduceMotion
                          ? { duration: 8, repeat: Infinity, ease: "linear" }
                          : undefined
                      }
                      className="flex h-full w-full items-center justify-center"
                    >
                      <Disc3 className={cn("h-8 w-8", palette.disc)} aria-hidden="true" />
                    </motion.div>
                  )}
                </div>

                {/* Animated Track Metadata */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      <EqualizerBars
                        playing={playing}
                        colorClass={palette.dot}
                        reducedMotion={shouldReduceMotion}
                      />
                      <span>{playing ? "Now Playing" : "Paused"}</span>
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Toggle queue"
                        aria-expanded={queueOpen}
                        onClick={() => setQueueOpen((q) => !q)}
                        className={cn(
                          "flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
                          queueOpen
                            ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                            : "text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                        )}
                      >
                        <ListMusic className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        aria-label="Collapse to compact bar"
                        onClick={() => setCompact(true)}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                      >
                        <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={currentTrack.id}
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -8 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                      className="mt-1"
                    >
                      <h3 className="truncate text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
                        {currentTrack.title}
                      </h3>
                      <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                        {currentTrack.artist}
                        {currentTrack.album ? ` · ${currentTrack.album}` : ""}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Interactive Scrubbing + Transport Controls */}
              <div className="p-4">
                <div>
                  <div className="relative flex items-center">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                      <div
                        className={cn("h-full rounded-full transition-[width] duration-150", palette.bar)}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={duration}
                      value={elapsed}
                      onChange={handleScrub}
                      aria-label="Seek track position"
                      className="absolute inset-0 h-4 w-full cursor-pointer opacity-0"
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between font-mono text-[10px] tabular-nums text-neutral-500 dark:text-neutral-400">
                    <span>{formatSeconds(elapsed)}</span>
                    <span>{formatSeconds(duration)}</span>
                  </div>
                </div>

                {/* Transport Row */}
                <div className="mt-3 flex items-center justify-center gap-5">
                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                    aria-label="Previous track"
                    onClick={() => selectTrack(trackIndex - 1)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    <SkipBack className="h-4 w-4" aria-hidden="true" />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    aria-label={playing ? "Pause" : "Play"}
                    onClick={() => setPlaying((prev) => !prev)}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-neutral-950 text-white shadow-sm transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                  >
                    {playing ? (
                      <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                    )}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                    aria-label="Next track"
                    onClick={() => selectTrack(trackIndex + 1)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    <SkipForward className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                </div>
              </div>

              {/* Animated Expandable Track Queue */}
              <AnimatePresence initial={false}>
                {queueOpen && (
                  <motion.div
                    key="track-queue"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { height: 0, opacity: 0 }
                    }
                    animate={{ height: "auto", opacity: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { height: 0, opacity: 0 }
                    }
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 340, damping: 30 }
                    }
                    className="overflow-hidden border-t border-neutral-200/80 dark:border-neutral-800/80"
                  >
                    <div className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                      {safeTracks.map((track, idx) => {
                        const isActive = idx === trackIndex;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => selectTrack(idx)}
                            aria-current={isActive ? "true" : undefined}
                            className={cn(
                              "group flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-400",
                              isActive
                                ? "bg-neutral-100/90 dark:bg-neutral-900"
                                : "hover:bg-neutral-50 dark:hover:bg-neutral-900/50"
                            )}
                          >
                            <span className="flex w-4 shrink-0 items-center justify-center font-mono text-[10px] text-neutral-400">
                              {isActive && playing ? (
                                <EqualizerBars
                                  playing
                                  colorClass={palette.dot}
                                  reducedMotion={shouldReduceMotion}
                                />
                              ) : (
                                <>
                                  <span className="group-hover:hidden">{idx + 1}</span>
                                  <Play
                                    className="hidden h-3 w-3 fill-current text-neutral-700 group-hover:block dark:text-neutral-200"
                                    aria-hidden="true"
                                  />
                                </>
                              )}
                            </span>

                            <div className="min-w-0 flex-1">
                              <p
                                className={cn(
                                  "truncate text-xs font-medium",
                                  isActive
                                    ? "text-neutral-950 dark:text-white"
                                    : "text-neutral-700 dark:text-neutral-300"
                                )}
                              >
                                {track.title}
                              </p>
                              <p className="truncate text-[10px] text-neutral-500 dark:text-neutral-400">
                                {track.artist}
                              </p>
                            </div>

                            <span className="font-mono text-[10px] tabular-nums text-neutral-400">
                              {formatSeconds(track.durationSeconds)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

StudioMusicPlayer.displayName = "StudioMusicPlayer";

export default StudioMusicPlayer;
