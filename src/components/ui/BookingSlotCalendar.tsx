"use client";

import {
  forwardRef,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Calendar1Icon, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export type BookingSlotInput =
  | string
  | Readonly<{
    label: string;
    available?: boolean;
  }>;

const DEFAULT_SLOTS: readonly BookingSlotInput[] = [
  { label: "9:00 AM", available: true },
  { label: "9:30 AM", available: true },
  { label: "10:00 AM", available: true },
  { label: "10:30 AM", available: false },
  { label: "11:00 AM", available: true },
  { label: "2:00 PM", available: true },
  { label: "2:30 PM", available: false },
  { label: "3:00 PM", available: true },
];

function startOfWeek(date: Date) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() - copy.getDay());
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function isSameDate(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function isBeforeDay(date: Date, day: Date) {
  return startOfDay(date).getTime() < startOfDay(day).getTime();
}

export type BookingSlotCalendarProps = Readonly<
  {
    /** Header title shown next to the calendar mark */
    title?: string;
    /** Meeting duration / location subtitle */
    subtitle?: string;
    /** Static or dynamic list of available/unavailable time slots */
    slots?: readonly BookingSlotInput[];
    /** List of slot labels marked unavailable (used with string[] slots) */
    unavailableSlots?: readonly string[];
    /** Dynamic resolver returning slots for a given selected date */
    getSlotsForDate?: (date: Date) => readonly BookingSlotInput[];
    /** Initial pre-selected slot label */
    defaultSelectedSlot?: string | null;
    /** Callback invoked when the user picks an available slot */
    onBook?: (date: Date, slot: string) => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "title">
>;

// Booking calendar — dynamic weekly appointment picker: pick a day,
// then tap an available time slot.
export const BookingSlotCalendar = forwardRef<
  HTMLDivElement,
  BookingSlotCalendarProps
>(
  (
    {
      className,
      title = "Book a slot",
      subtitle = "30 min · video call",
      slots = DEFAULT_SLOTS,
      unavailableSlots = [],
      getSlotsForDate,
      defaultSelectedSlot = null,
      onBook,
      ...props
    },
    ref
  ) => {
    const shouldReduceMotion = useReducedMotion();
    const today = useMemo(() => startOfDay(new Date()), []);
    const [weekStart, setWeekStart] = useState(() => startOfWeek(today));
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [slideDirection, setSlideDirection] = useState(0);

    // Keep defaultSelectedSlot prop referenced for API compatibility when omitted
    void defaultSelectedSlot;

    const days = useMemo(
      () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
      [weekStart]
    );

    const canGoPrev = !isBeforeDay(addDays(weekStart, -1), today);

    const monthLabel = days[3]?.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    const dayLabel = selectedDay
      ? selectedDay.toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        })
      : null;

    const normalizedSlots = useMemo(() => {
      if (!selectedDay) return [];
      const raw = getSlotsForDate ? getSlotsForDate(selectedDay) : slots;
      const unavailableSet = new Set(unavailableSlots);
      return raw.map((entry) => {
        if (typeof entry === "string") {
          return { label: entry, available: !unavailableSet.has(entry) };
        }
        return {
          label: entry.label,
          available:
            entry.available !== undefined
              ? entry.available && !unavailableSet.has(entry.label)
              : !unavailableSet.has(entry.label),
        };
      });
    }, [getSlotsForDate, selectedDay, slots, unavailableSlots]);

    const pickDay = (date: Date) => {
      if (isBeforeDay(date, today)) return;
      if (selectedDay && isSameDate(date, selectedDay)) return;
      setSelectedDay(startOfDay(date));
      setSelectedSlot(null);
    };

    const pickSlot = (slotLabel: string) => {
      if (!selectedDay || isBeforeDay(selectedDay, today)) return;
      setSelectedSlot(slotLabel);
      onBook?.(selectedDay, slotLabel);
    };

    const goPrevWeek = () => {
      if (!canGoPrev) return;
      setSlideDirection(-1);
      setWeekStart((prev) => addDays(prev, -7));
    };

    const goNextWeek = () => {
      setSlideDirection(1);
      setWeekStart((prev) => addDays(prev, 7));
    };

    return (
      <div
        ref={ref}
        data-slot="booking-slot-calendar"
        className={cn(
          "w-full max-w-[360px] select-none overflow-hidden rounded-2xl border border-neutral-200/90 bg-white font-sans text-neutral-950 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.08)] dark:border-neutral-800/90 dark:bg-[#0B0C0E] dark:text-neutral-50 dark:shadow-[0_16px_36px_-14px_rgba(0,0,0,0.65)]",
          className
        )}
        {...props}
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-neutral-200/80 px-5 py-4 dark:border-neutral-800/80">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
            <Calendar1Icon />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              {title}
            </p>
            <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="px-5 py-4">
          {/* Month + week navigation */}
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
              {monthLabel}
            </p>
            <div className="flex items-center">
              <button
                type="button"
                aria-label="Previous week"
                disabled={!canGoPrev}
                onClick={goPrevWeek}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
                  canGoPrev
                    ? "cursor-pointer text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                    : "cursor-not-allowed text-neutral-300 dark:text-neutral-700"
                )}
              >
                <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next week"
                onClick={goNextWeek}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              >
                <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Week strip */}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={weekStart.toISOString()}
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
              className="grid grid-cols-7"
            >
              {days.map((date) => {
                const active = selectedDay !== null && isSameDate(date, selectedDay);
                const isToday = isSameDate(date, today);
                const past = isBeforeDay(date, today);
                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    aria-label={date.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                    aria-pressed={active}
                    aria-disabled={past || undefined}
                    disabled={past}
                    onClick={() => pickDay(date)}
                    className={cn(
                      "group flex flex-col items-center gap-1 focus-visible:outline-none",
                      past ? "cursor-not-allowed" : "cursor-pointer"
                    )}
                  >
                    <span
                      className={cn(
                        "text-[10px] font-medium uppercase tracking-wide",
                        past
                          ? "text-neutral-300 dark:text-neutral-700"
                          : "text-neutral-500 dark:text-neutral-400"
                      )}
                    >
                      {date.toLocaleDateString("en-US", { weekday: "narrow" })}
                    </span>
                    <span
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors duration-150",
                        !past &&
                        "group-focus-visible:ring-2 group-focus-visible:ring-neutral-400",
                        past && "text-neutral-300 dark:text-neutral-700",
                        !past &&
                        active &&
                        "bg-neutral-900 font-semibold text-white dark:bg-white dark:text-neutral-950",
                        !past &&
                        !active &&
                        isToday &&
                        "bg-neutral-100 font-semibold text-neutral-900 group-hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100 dark:group-hover:bg-neutral-700",
                        !past &&
                        !active &&
                        !isToday &&
                        "text-neutral-700 group-hover:bg-neutral-100 dark:text-neutral-300 dark:group-hover:bg-neutral-800/70"
                      )}
                    >
                      {date.getDate()}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {/* Time slots (hidden until a date is selected) */}
          <AnimatePresence mode="wait" initial={false}>
            {selectedDay && (
              <motion.div
                key={selectedDay.toISOString()}
                initial={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 360, damping: 28, mass: 0.8 }
                }
                className="mt-4 border-t border-neutral-200/70 pt-3.5 dark:border-neutral-800/80"
              >
                <p className="mb-2.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  {dayLabel}
                </p>

                {normalizedSlots.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {normalizedSlots.map((slot, index) => {
                      const taken = !slot.available;
                      const active = selectedSlot === slot.label;

                      return (
                        <motion.button
                          key={slot.label}
                          type="button"
                          disabled={taken}
                          aria-pressed={active}
                          onClick={() => pickSlot(slot.label)}
                          initial={
                            shouldReduceMotion
                              ? false
                              : { opacity: 0, y: 6 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : {
                                  type: "spring",
                                  stiffness: 400,
                                  damping: 28,
                                  delay: Math.min(index * 0.03, 0.24),
                                }
                          }
                          className={cn(
                            "h-9 rounded-lg text-xs font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
                            taken &&
                              "cursor-not-allowed bg-neutral-100/70 text-neutral-300 line-through dark:bg-neutral-900/60 dark:text-neutral-600",
                            !taken &&
                              active &&
                              "cursor-pointer bg-neutral-900 text-white dark:bg-white dark:text-neutral-950",
                            !taken &&
                              !active &&
                              "cursor-pointer bg-neutral-100/80 text-neutral-700 hover:bg-neutral-200/70 hover:text-neutral-950 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                          )}
                        >
                          {slot.label}
                        </motion.button>
                      );
                    })}
                  </div>
                ) : (
                  <motion.div
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, y: 6 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 320, damping: 26 }
                    }
                    className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-neutral-200/90 bg-neutral-50/70 px-4 py-5 text-center dark:border-neutral-800 dark:bg-neutral-900/40"
                  >
                    <Clock
                      className="h-4 w-4 text-neutral-400 dark:text-neutral-500"
                      aria-hidden="true"
                    />
                    <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                      No open slots for this date
                    </p>
                    <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
                      Try selecting another day above.
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }
);

BookingSlotCalendar.displayName = "BookingSlotCalendar";

export default BookingSlotCalendar;
