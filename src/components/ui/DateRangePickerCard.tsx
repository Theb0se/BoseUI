"use client";

import {
  forwardRef,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const;

type DayCell = Readonly<{ day: number; month: number; year: number }>;

function buildMonthCells(year: number, month: number): Array<DayCell | null> {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<DayCell | null> = [];

  for (let index = 0; index < firstDay; index += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, month, year });
  }
  return cells;
}

function toKey(cell: DayCell) {
  return `${cell.year}-${cell.month}-${cell.day}`;
}

function formatCell(cell: DayCell) {
  return new Date(cell.year, cell.month, cell.day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export type DateRangePickerCardProps = Readonly<
  {
    defaultYear?: number;
    defaultMonth?: number;
    onChange?: (start: Date | null, end: Date | null) => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "onChange">
>;

// Date range picker — first tap sets start, second tap sets end, range fills between.
export const DateRangePickerCard = forwardRef<
  HTMLDivElement,
  DateRangePickerCardProps
>(({ className, defaultYear, defaultMonth, onChange, ...props }, ref) => {
  const shouldReduceMotion = useReducedMotion();
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(defaultYear ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(defaultMonth ?? today.getMonth());
  const [start, setStart] = useState<DayCell | null>(null);
  const [end, setEnd] = useState<DayCell | null>(null);
  const [slideDirection, setSlideDirection] = useState(0);

  const cells = useMemo(
    () => buildMonthCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" }
  );

  const shiftMonth = (delta: number) => {
    setSlideDirection(delta);
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectCell = (cell: DayCell) => {
    if (!start || (start && end)) {
      setStart(cell);
      setEnd(null);
      onChange?.(new Date(cell.year, cell.month, cell.day), null);
      return;
    }

    const startTime = new Date(start.year, start.month, start.day).getTime();
    const cellTime = new Date(cell.year, cell.month, cell.day).getTime();

    if (cellTime < startTime) {
      setEnd(start);
      setStart(cell);
      onChange?.(
        new Date(cell.year, cell.month, cell.day),
        new Date(start.year, start.month, start.day)
      );
    } else {
      setEnd(cell);
      onChange?.(
        new Date(start.year, start.month, start.day),
        new Date(cell.year, cell.month, cell.day)
      );
    }
  };

  const inRange = (cell: DayCell) => {
    if (!start || !end) return false;
    const time = new Date(cell.year, cell.month, cell.day).getTime();
    const a = new Date(start.year, start.month, start.day).getTime();
    const b = new Date(end.year, end.month, end.day).getTime();
    const min = Math.min(a, b);
    const max = Math.max(a, b);
    return time >= min && time <= max;
  };

  const rangeLabel =
    start && end
      ? `${formatCell(start)} – ${formatCell(end)}`
      : start
        ? `${formatCell(start)} – pick end`
        : "Select a date range";

  return (
    <div
      ref={ref}
      data-slot="date-range-picker-card"
      className={cn(
        "w-full max-w-[360px] select-none overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-4 font-sans text-neutral-950 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.08)] dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50 dark:shadow-[0_16px_36px_-14px_rgba(0,0,0,0.65)]",
        className
      )}
      {...props}
    >
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => shiftMonth(-1)}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-all duration-200 ease-out hover:bg-neutral-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-400 dark:hover:bg-neutral-800"
        >
          <ChevronLeft size={16} strokeWidth={2} />
        </button>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={monthLabel}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className="text-sm font-semibold text-neutral-900 dark:text-neutral-100"
          >
            {monthLabel}
          </motion.p>
        </AnimatePresence>

        <button
          type="button"
          aria-label="Next month"
          onClick={() => shiftMonth(1)}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-all duration-200 ease-out hover:bg-neutral-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-400 dark:hover:bg-neutral-800"
        >
          <ChevronRight size={16} strokeWidth={2} />
        </button>
      </div>

      <p
        key={rangeLabel}
        className="mb-3 text-xs text-neutral-500 dark:text-neutral-400"
      >
        {rangeLabel}
      </p>

      <div className="mb-2 grid grid-cols-7 text-center text-[10px] font-medium text-neutral-400 dark:text-neutral-500">
        {WEEKDAYS.map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={`${viewYear}-${viewMonth}`}
          initial={
            shouldReduceMotion
              ? false
              : { opacity: 0, x: slideDirection >= 0 ? 12 : -12 }
          }
          animate={{ opacity: 1, x: 0 }}
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, x: slideDirection >= 0 ? -12 : 12 }
          }
          transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: "easeOut" }}
          className="grid grid-cols-7 gap-y-1"
        >
          {cells.map((cell, index) => {
            if (!cell) {
              return <span key={`empty-${index}`} className="h-9" />;
            }

            const key = toKey(cell);
            const isStart = Boolean(start && toKey(start) === key);
            const isEnd = Boolean(end && toKey(end) === key);
            const isBetween = inRange(cell) && !isStart && !isEnd;

            return (
              <button
                key={key}
                type="button"
                aria-label={formatCell(cell)}
                aria-pressed={isStart || isEnd}
                onClick={() => selectCell(cell)}
                className={cn(
                  "mx-auto flex h-9 w-9 cursor-pointer items-center justify-center text-sm tabular-nums transition-all duration-200 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
                  isBetween &&
                    "w-full rounded-none bg-neutral-100 text-neutral-800 dark:bg-neutral-800/80 dark:text-neutral-200",
                  (isStart || isEnd) &&
                    "scale-100 rounded-full bg-neutral-900 font-semibold text-white dark:bg-white dark:text-neutral-950",
                  !isBetween &&
                    !isStart &&
                    !isEnd &&
                    "rounded-full text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800/70"
                )}
              >
                {cell.day}
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
});

DateRangePickerCard.displayName = "DateRangePickerCard";

export default DateRangePickerCard;
