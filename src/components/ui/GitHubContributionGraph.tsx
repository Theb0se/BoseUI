"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AnimatePresence,
  LayoutGroup,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";

/* ============================================================================
 * TUNING CONSTANTS
 * ========================================================================== */

export const CELL_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 26,
};

export const TOOLTIP_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

export const WAVE_STEP_MS = 10;
export const ROW_STEP_MS = 12;
export const WAVE_MAX_MS = 540;

export const PILL_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
};

function AnimatedStatNumber({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const prefersReduced = useReducedMotion();
  const mv = useMotionValue(value);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (prefersReduced) {
      mv.set(value);
      setDisplay(value);
      return;
    }
    const controls = animate(mv, value, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [mv, prefersReduced, value]);

  return (
    <span className="tabular-nums">
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/* ============================================================================
 * TYPES & PALETTES
 * ========================================================================== */

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;
export type ContributionPalette = "emerald" | "amber" | "violet" | "monochrome";

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level?: ContributionLevel;
}

export interface GitHubContributionGraphProps {
  /** Array of daily contribution entries (all graph data is driven from this prop). */
  data: ContributionDay[];
  /** Optional year (used to frame Jan 1 – Dec 31 when startDate/endDate are omitted). */
  year?: number;
  /** Optional explicit ISO start date (YYYY-MM-DD). */
  startDate?: string;
  /** Optional explicit ISO end date (YYYY-MM-DD). */
  endDate?: string;
  /** Built-in color palette. Default: "emerald". */
  palette?: ContributionPalette;
  /** Optional custom Tailwind class map overriding the palette for levels 0–4. */
  colors?: Record<ContributionLevel, string>;
  /** Size of each day cell in pixels. Default: 11. */
  cellSize?: number;
  /** Gap between cells in pixels. Default: 3. */
  cellGap?: number;
  /** Border radius of each cell in pixels. Default: 9999 (circle). */
  cellRadius?: number;
  /** Show month labels above the grid. Default: true. */
  showMonthLabels?: boolean;
  /** Show Mon/Wed/Fri labels to the left of the grid. Default: true. */
  showWeekdayLabels?: boolean;
  /** Show floating spring tooltip on hover/focus. Default: true. */
  showTooltip?: boolean;
  /** Optional summary stats header. Default: false (graph-only by default). */
  showStats?: boolean;
  /** Optional interactive intensity legend. Default: false (graph-only by default). */
  showLegend?: boolean;
  /** Custom tooltip renderer. */
  formatTooltip?: (day: ContributionDay) => React.ReactNode;
  /** Callback fired when a day cell is clicked. */
  onSelectDay?: (day: ContributionDay) => void;
  className?: string;
}

const PALETTE_CLASSES: Record<ContributionPalette, Record<ContributionLevel, string>> = {
  emerald: {
    0: "bg-neutral-100 dark:bg-neutral-900",
    1: "bg-emerald-200 dark:bg-emerald-950",
    2: "bg-emerald-400 dark:bg-emerald-800",
    3: "bg-emerald-500 dark:bg-emerald-600",
    4: "bg-emerald-600 dark:bg-emerald-400",
  },
  amber: {
    0: "bg-neutral-100 dark:bg-neutral-900",
    1: "bg-amber-200 dark:bg-amber-950",
    2: "bg-amber-300 dark:bg-amber-800",
    3: "bg-amber-500 dark:bg-amber-600",
    4: "bg-amber-600 dark:bg-amber-400",
  },
  violet: {
    0: "bg-neutral-100 dark:bg-neutral-900",
    1: "bg-violet-200 dark:bg-violet-950",
    2: "bg-violet-400 dark:bg-violet-800",
    3: "bg-violet-500 dark:bg-violet-600",
    4: "bg-violet-600 dark:bg-violet-400",
  },
  monochrome: {
    0: "bg-neutral-100 dark:bg-neutral-900",
    1: "bg-neutral-300 dark:bg-neutral-700",
    2: "bg-neutral-500 dark:bg-neutral-500",
    3: "bg-neutral-700 dark:bg-neutral-300",
    4: "bg-neutral-950 dark:bg-white",
  },
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function computeLevel(count: number, maxCount: number): ContributionLevel {
  if (count <= 0) return 0;
  if (maxCount <= 0) return 1;
  const ratio = count / maxCount;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function formatDateLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/* ============================================================================
 * HELPERS: BUILD 53x7 WEEK MATRIX & STREAKS
 * ========================================================================== */

interface GridCell {
  date: string;
  count: number;
  level: ContributionLevel;
  weekIndex: number;
  dayOfWeek: number;
}

function buildContributionGrid(
  data: readonly ContributionDay[],
  year?: number,
  explicitStart?: string,
  explicitEnd?: string
) {
  const byDate = new Map<string, ContributionDay>();
  let maxCount = 0;

  for (const entry of data) {
    byDate.set(entry.date, entry);
    if (entry.count > maxCount) maxCount = entry.count;
  }

  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));
  const startStr =
    explicitStart ??
    (year ? `${year}-01-01` : undefined) ??
    sorted[0]?.date ??
    "2026-01-01";
  const endStr =
    explicitEnd ??
    (year ? `${year}-12-31` : undefined) ??
    sorted[sorted.length - 1]?.date ??
    "2026-12-31";

  const [sy, sm, sd] = startStr.split("-").map(Number);
  const [ey, em, ed] = endStr.split("-").map(Number);
  const startDate = new Date(Date.UTC(sy, sm - 1, sd));
  const endDate = new Date(Date.UTC(ey, em - 1, ed));

  // Align start back to Sunday
  const alignedStart = new Date(startDate);
  alignedStart.setUTCDate(alignedStart.getUTCDate() - alignedStart.getUTCDay());

  const weeks: Array<Array<GridCell | null>> = [];
  const monthLabels: Array<{ label: string; weekIndex: number }> = [];
  let lastMonth = -1;

  let current = new Date(alignedStart);
  let weekIndex = 0;

  let totalContributions = 0;
  let longestStreak = 0;
  let runningStreak = 0;
  let activeDays = 0;

  while (current <= endDate) {
    const week: Array<GridCell | null> = [];
    for (let dow = 0; dow < 7; dow++) {
      if (current < startDate || current > endDate) {
        week.push(null);
      } else {
        const iso = current.toISOString().slice(0, 10);
        const found = byDate.get(iso);
        const count = found?.count ?? 0;
        const level = found?.level ?? computeLevel(count, maxCount);

        totalContributions += count;
        if (count > 0) {
          activeDays++;
          runningStreak++;
          if (runningStreak > longestStreak) longestStreak = runningStreak;
        } else {
          runningStreak = 0;
        }

        const month = current.getUTCMonth();
        if (dow === 0 && month !== lastMonth) {
          monthLabels.push({ label: MONTHS[month], weekIndex });
          lastMonth = month;
        }

        week.push({
          date: iso,
          count,
          level,
          weekIndex,
          dayOfWeek: dow,
        });
      }
      current.setUTCDate(current.getUTCDate() + 1);
    }
    weeks.push(week);
    weekIndex++;
  }

  // Compute current streak from end of sorted data
  let currentStreak = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].count > 0) currentStreak++;
    else if (currentStreak > 0) break;
  }

  return {
    weeks,
    monthLabels,
    totalContributions,
    longestStreak,
    currentStreak,
    activeDays,
  };
}

/* ============================================================================
 * MAIN COMPONENT
 * ========================================================================== */

export function GitHubContributionGraph({
  data,
  year,
  startDate,
  endDate,
  palette = "emerald",
  colors: customColors,
  cellSize = 11,
  cellGap = 3,
  cellRadius = 9999,
  showMonthLabels = true,
  showWeekdayLabels = true,
  showTooltip = true,
  showStats = false,
  showLegend = false,
  formatTooltip,
  onSelectDay,
  className,
}: GitHubContributionGraphProps) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());

  const isInView = useInView(containerRef, {
    once: true,
    margin: "-30px 0px",
  });

  const [hoveredCell, setHoveredCell] = useState<{
    cell: GridCell;
    x: number;
    y: number;
  } | null>(null);
  const [activeLevelFilter, setActiveLevelFilter] =
    useState<ContributionLevel | null>(null);
  const [selectedDay, setSelectedDay] = useState<GridCell | null>(null);
  const [pulseDate, setPulseDate] = useState<string | null>(null);

  const {
    weeks,
    monthLabels,
    totalContributions,
    longestStreak,
    currentStreak,
    activeDays,
  } = useMemo(
    () => buildContributionGrid(data, year, startDate, endDate),
    [data, year, startDate, endDate]
  );

  const colors = customColors ?? PALETTE_CLASSES[palette];

  // Always keep the matrix scrolled to the right (most recent weeks) on mount and data/year updates
  useEffect(() => {
    const scrollToRight = () => {
      const el = scrollContainerRef.current;
      if (!el) return;
      el.scrollLeft = el.scrollWidth - el.clientWidth;
    };
    scrollToRight();
    const rafId = requestAnimationFrame(scrollToRight);
    return () => cancelAnimationFrame(rafId);
  }, [weeks.length, year, startDate, endDate, cellSize, cellGap]);

  const handleCellHover = useCallback(
    (cell: GridCell, el: HTMLButtonElement | null) => {
      if (!el || !gridRef.current) return;
      const gridRect = gridRef.current.getBoundingClientRect();
      const cellRect = el.getBoundingClientRect();
      setHoveredCell({
        cell,
        x: cellRect.left - gridRect.left + cellRect.width / 2,
        y: cellRect.top - gridRect.top,
      });
    },
    []
  );

  const handleCellKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, cell: GridCell) => {
      let nextWeek = cell.weekIndex;
      let nextDow = cell.dayOfWeek;

      if (e.key === "ArrowRight") nextWeek++;
      else if (e.key === "ArrowLeft") nextWeek--;
      else if (e.key === "ArrowDown") nextDow++;
      else if (e.key === "ArrowUp") nextDow--;
      else return;

      e.preventDefault();
      const target = weeks[nextWeek]?.[nextDow];
      if (target) {
        const el = cellRefs.current.get(target.date);
        el?.focus();
        handleCellHover(target, el ?? null);
      }
    },
    [handleCellHover, weeks]
  );

  return (
    <div
      ref={containerRef}
      className={cx(
        "w-full font-sans text-neutral-900 dark:text-white",
        className
      )}
    >
      {/* Optional Header Summary */}
      {showStats && (
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-semibold tracking-tight">
              <AnimatedStatNumber value={totalContributions} />
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              contributions{year ? ` in ${year}` : ""}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-neutral-500 tabular-nums dark:text-neutral-400">
            <span>
              Streak{" "}
              <strong className="font-medium text-neutral-900 dark:text-white">
                <AnimatedStatNumber value={currentStreak} suffix="d" />
              </strong>
            </span>
            <span>
              Best{" "}
              <strong className="font-medium text-neutral-900 dark:text-white">
                <AnimatedStatNumber value={longestStreak} suffix="d" />
              </strong>
            </span>
            <span>
              Active{" "}
              <strong className="font-medium text-neutral-900 dark:text-white">
                <AnimatedStatNumber value={activeDays} suffix="d" />
              </strong>
            </span>
          </div>
        </div>
      )}

      {/* Scrollable Matrix */}
      <div
        ref={scrollContainerRef}
        className="relative overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        <div
          ref={gridRef}
          className="relative inline-block min-w-full"
          onMouseLeave={() => setHoveredCell(null)}
        >
          {/* Floating Spring Tooltip */}
          <AnimatePresence>
            {showTooltip && hoveredCell && (
              <motion.div
                key="tooltip"
                initial={{ opacity: 0, y: 4, scale: 0.94 }}
                animate={{
                  opacity: 1,
                  x: hoveredCell.x,
                  y: hoveredCell.y - 8,
                  scale: 1,
                }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={
                  prefersReduced ? { duration: 0.1 } : TOOLTIP_SPRING
                }
                style={{ left: 0, top: 0 }}
                className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-black/10 bg-neutral-950 px-2.5 py-1.5 text-[11px] text-white shadow-lg dark:border-white/15 dark:bg-white dark:text-neutral-950"
              >
                {formatTooltip ? (
                  formatTooltip(hoveredCell.cell)
                ) : (
                  <>
                    <span className="font-mono font-semibold tabular-nums">
                      {hoveredCell.cell.count === 0
                        ? "No"
                        : hoveredCell.cell.count}
                    </span>{" "}
                    contribution{hoveredCell.cell.count === 1 ? "" : "s"} ·{" "}
                    <span className="opacity-75">
                      {formatDateLabel(hoveredCell.cell.date)}
                    </span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Month Labels */}
          {showMonthLabels && (
            <div
              className="mb-1.5 flex font-mono text-[10px] text-neutral-400 dark:text-neutral-500"
              style={{ paddingLeft: showWeekdayLabels ? 30 : 0 }}
            >
              {weeks.map((_, wIdx) => {
                const month = monthLabels.find((m) => m.weekIndex === wIdx);
                return (
                  <div
                    key={wIdx}
                    style={{ width: cellSize + cellGap }}
                    className="shrink-0"
                  >
                    {month && <span>{month.label}</span>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Weekday Labels + 53x7 Grid */}
          <div className="flex items-start gap-2">
            {showWeekdayLabels && (
              <div
                className="flex flex-col pt-[1px] font-mono text-[10px] text-neutral-400 dark:text-neutral-500"
                style={{ gap: cellGap, lineHeight: `${cellSize}px` }}
              >
                <span style={{ height: cellSize }} />
                <span style={{ height: cellSize }}>Mon</span>
                <span style={{ height: cellSize }} />
                <span style={{ height: cellSize }}>Wed</span>
                <span style={{ height: cellSize }} />
                <span style={{ height: cellSize }}>Fri</span>
                <span style={{ height: cellSize }} />
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={`${year ?? "range"}-${startDate ?? ""}-${endDate ?? ""}`}
                role="grid"
                aria-label="GitHub contribution activity"
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: prefersReduced ? 0.12 : 0.2 }}
                className="flex"
                style={{ gap: cellGap }}
              >
                {weeks.map((week, wIdx) => (
                  <div
                    key={wIdx}
                    role="row"
                    className="flex flex-col"
                    style={{ gap: cellGap }}
                  >
                    {week.map((cell, dIdx) => {
                      if (!cell) {
                        return (
                          <div
                            key={`empty-${wIdx}-${dIdx}`}
                            style={{ width: cellSize, height: cellSize }}
                            aria-hidden="true"
                          />
                        );
                      }

                      const isDimmed =
                        activeLevelFilter !== null &&
                        cell.level !== activeLevelFilter;
                      const isSelected = selectedDay?.date === cell.date;
                      const isHovered = hoveredCell?.cell.date === cell.date;
                      const isNeighbor =
                        !prefersReduced &&
                        hoveredCell !== null &&
                        !isHovered &&
                        Math.abs(hoveredCell.cell.weekIndex - wIdx) +
                          Math.abs(hoveredCell.cell.dayOfWeek - dIdx) ===
                          1;

                      const cellDelay = prefersReduced
                        ? 0
                        : Math.min(
                            wIdx * WAVE_STEP_MS + dIdx * ROW_STEP_MS,
                            WAVE_MAX_MS
                          ) / 1000;

                      return (
                        <motion.button
                          key={cell.date}
                          ref={(el) => {
                            if (el) cellRefs.current.set(cell.date, el);
                            else cellRefs.current.delete(cell.date);
                          }}
                          type="button"
                          role="gridcell"
                          aria-label={`${cell.count} contribution${
                            cell.count === 1 ? "" : "s"
                          } on ${formatDateLabel(cell.date)}`}
                          aria-pressed={isSelected}
                          style={{
                            width: cellSize,
                            height: cellSize,
                            borderRadius: cellRadius,
                          }}
                          initial={
                            prefersReduced
                              ? { opacity: 1 }
                              : { opacity: 0, scale: 0.4, y: 3 }
                          }
                          animate={
                            isInView
                              ? {
                                  opacity: isDimmed ? 0.18 : 1,
                                  scale: isHovered
                                    ? 1.38
                                    : isNeighbor
                                      ? 1.14
                                      : 1,
                                  y: 0,
                                  zIndex: isHovered ? 20 : isNeighbor ? 10 : 0,
                                }
                              : undefined
                          }
                          transition={
                            isHovered || isNeighbor
                              ? CELL_SPRING
                              : {
                                  duration: prefersReduced ? 0.1 : 0.3,
                                  delay: cellDelay,
                                  ease: [0.22, 1, 0.36, 1],
                                }
                          }
                          whileTap={
                            prefersReduced ? undefined : { scale: 0.86 }
                          }
                          onMouseEnter={(e) =>
                            handleCellHover(cell, e.currentTarget)
                          }
                          onFocus={(e) =>
                            handleCellHover(cell, e.currentTarget)
                          }
                          onKeyDown={(e) => handleCellKeyDown(e, cell)}
                          onClick={() => {
                            setSelectedDay((prev) =>
                              prev?.date === cell.date ? null : cell
                            );
                            setPulseDate(cell.date);
                            window.setTimeout(() => {
                              setPulseDate((cur) =>
                                cur === cell.date ? null : cur
                              );
                            }, 450);
                            onSelectDay?.(cell);
                          }}
                          className={cx(
                            "relative ring-1 ring-inset ring-black/[0.05] transition-colors dark:ring-white/[0.06]",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
                            colors[cell.level],
                            isSelected &&
                              "ring-2 ring-neutral-900 dark:ring-white"
                          )}
                        >
                          <AnimatePresence>
                            {pulseDate === cell.date && !prefersReduced && (
                              <motion.span
                                aria-hidden="true"
                                initial={{ scale: 0.8, opacity: 0.75 }}
                                animate={{ scale: 2.5, opacity: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.42, ease: "easeOut" }}
                                style={{ borderRadius: cellRadius }}
                                className="pointer-events-none absolute inset-0 ring-2 ring-neutral-900 dark:ring-white"
                              />
                            )}
                          </AnimatePresence>
                        </motion.button>
                      );
                    })}
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Interactive Legend & Selected Day Pill */}
      {showLegend && (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
          <div className="min-h-[22px] flex items-center">
            <AnimatePresence mode="wait">
              {selectedDay ? (
                <motion.button
                  key={selectedDay.date}
                  type="button"
                  onClick={() => setSelectedDay(null)}
                  initial={{ opacity: 0, y: 4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: prefersReduced ? 0.1 : 0.18 }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-neutral-100 px-2.5 py-0.5 font-mono text-[10px] text-neutral-800 hover:bg-neutral-200 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                >
                  <span className="font-semibold">{selectedDay.count}</span>
                  <span>
                    on {formatDateLabel(selectedDay.date)} · Clear
                  </span>
                </motion.button>
              ) : (
                <motion.span
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="font-mono text-[10px]"
                >
                  {activeLevelFilter !== null
                    ? `Filtering level ${activeLevelFilter} (click to clear)`
                    : "Hover cells to inspect · Click legend to filter"}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[10px]">Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => {
              const active = activeLevelFilter === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() =>
                    setActiveLevelFilter((prev) => (prev === lvl ? null : lvl))
                  }
                  onMouseEnter={() => setActiveLevelFilter(lvl)}
                  onMouseLeave={() => setActiveLevelFilter(null)}
                  aria-label={`Filter level ${lvl} contributions`}
                  aria-pressed={active}
                  style={{ borderRadius: cellRadius }}
                  className={cx(
                    "h-[11px] w-[11px] ring-1 ring-inset ring-black/[0.06] transition-transform duration-150 hover:scale-125 dark:ring-white/[0.08]",
                    colors[lvl],
                    active && "ring-2 ring-neutral-900 dark:ring-white"
                  )}
                />
              );
            })}
            <span className="font-mono text-[10px]">More</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * DEMO (Deterministic multi-year contribution generator)
 * ========================================================================== */

function generateYearData(year: number): ContributionDay[] {
  const days: ContributionDay[] = [];
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year, 11, 31));
  let seed = year * 9301 + 49297;

  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const dow = d.getUTCDay();
    const isWeekend = dow === 0 || dow === 6;
    const r = nextRand();
    let count = 0;

    if (r > (isWeekend ? 0.58 : 0.28)) {
      const burst = nextRand();
      if (burst > 0.88) count = Math.floor(nextRand() * 10) + 12;
      else if (burst > 0.62) count = Math.floor(nextRand() * 6) + 6;
      else if (burst > 0.3) count = Math.floor(nextRand() * 4) + 2;
      else count = 1;
    }

    days.push({
      date: d.toISOString().slice(0, 10),
      count,
    });
  }

  return days;
}

const PALETTES: ContributionPalette[] = [
  "emerald",
  "monochrome",
  "amber",
  "violet",
];

export function GitHubContributionGraphDemo({
  className,
}: {
  className?: string;
}) {
  const demoId = useId();
  const prefersReduced = useReducedMotion();
  const [year, setYear] = useState<number>(2026);
  const [palette, setPalette] = useState<ContributionPalette>("emerald");
  const [replayKey, setReplayKey] = useState<number>(0);

  const data = useMemo(() => generateYearData(year), [year]);

  return (
    <LayoutGroup id={demoId}>
      <div className={cx("w-full space-y-3", className)}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-full border border-black/10 bg-neutral-100 p-1 dark:border-white/10 dark:bg-neutral-900">
            {[2024, 2025, 2026].map((y) => {
              const selected = year === y;
              return (
                <button
                  key={y}
                  type="button"
                  onClick={() => setYear(y)}
                  className={cx(
                    "relative rounded-full px-3 py-1 font-mono text-[11px] transition-colors",
                    selected
                      ? "text-white dark:text-neutral-950"
                      : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId={`year-pill-${demoId}`}
                      transition={prefersReduced ? { duration: 0.1 } : PILL_SPRING}
                      className="absolute inset-0 rounded-full bg-neutral-950 dark:bg-white"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{y}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-black/10 bg-neutral-100 p-1 dark:border-white/10 dark:bg-neutral-900">
              {PALETTES.map((p) => {
                const selected = palette === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPalette(p)}
                    className={cx(
                      "relative rounded-full px-2.5 py-1 font-mono text-[10px] capitalize transition-colors",
                      selected
                        ? "text-white dark:text-neutral-950"
                        : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId={`palette-pill-${demoId}`}
                        transition={
                          prefersReduced ? { duration: 0.1 } : PILL_SPRING
                        }
                        className="absolute inset-0 rounded-full bg-neutral-950 dark:bg-white"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{p}</span>
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              onClick={() => setReplayKey((k) => k + 1)}
              className="rounded-full border border-black/10 bg-white px-3 py-1 font-sans text-xs font-medium text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-white/15 dark:bg-neutral-950 dark:text-white dark:hover:bg-neutral-800"
            >
              Replay
            </motion.button>
          </div>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-4 sm:p-5 dark:border-white/10 dark:bg-neutral-950">
          <GitHubContributionGraph
            key={replayKey}
            data={data}
            year={year}
            palette={palette}
            showStats
            showLegend
          />
        </div>
      </div>
    </LayoutGroup>
  );
}

export default GitHubContributionGraph;
