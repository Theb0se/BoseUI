
"use client";

import React, { useState, memo, useMemo } from "react";
import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface DaySelectorProps extends HTMLMotionProps<"div"> {
  nextDaysCount?: number;
  onDaySelect?: (date: Date) => void;
}

const DayItem = memo(function DayItem({
  day,
  index,
  selected,
  onSelect,
  reduceMotion,
}: {
  day: {
    dayName: string;
    date: string;
    fullDate: Date;
  };
  index: number;
  selected: boolean;
  onSelect: (index: number) => void;
  reduceMotion: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(index)}
      whileTap={reduceMotion ? undefined : { scale: 0.95 }}
      className={cn(
        "relative isolate flex shrink-0 min-w-12 flex-col items-center justify-center",
        "rounded-xl px-3 py-2 outline-none",
        "focus-visible:ring-2 focus-visible:ring-neutral-500",
        "transition-colors duration-200",
        selected
          ? "text-white dark:text-neutral-900"
          : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
      )}
    >
      {selected ? (
        <motion.div
          layoutId="day-selector-active"
          className="absolute inset-0 -z-10 rounded-xl bg-neutral-900 dark:bg-white"
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                type: "spring",
                stiffness: 400,
                damping: 32,
              }
          }
        />
      ) : null}

      <span className="text-xs font-semibold">
        {day.dayName}
      </span>

      <span className="mt-0.5 text-sm font-bold">
        {day.date}
      </span>
    </motion.button>
  );
});

DayItem.displayName = "DayItem";

export function DaySelector({
  className,
  nextDaysCount = 15,
  onDaySelect,
  ...props
}: DaySelectorProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [selectedDate, setSelectedDate] = useState(0);

  const nextDays = useMemo(() => {
    const today = new Date();

    return Array.from({ length: nextDaysCount }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);

      return {
        dayName: d.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        date: d.toLocaleDateString("en-US", {
          day: "numeric",
        }),
        fullDate: d,
      };
    });
  }, [nextDaysCount]);

  const handleSelect = (index: number) => {
    setSelectedDate(index);
    onDaySelect?.(nextDays[index].fullDate);
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.35 }}
      className={cn(
        "relative w-[470px] max-w-[90vw] overflow-hidden rounded-lg",
        "border border-neutral-200 bg-white p-2 text-neutral-950",
        "dark:border-neutral-800 dark:bg-neutral-950 dark:text-white",
        className
      )}
      {...props}
    >
      <div className="flex w-full gap-2 overflow-x-auto scrollbar-hide">
        {nextDays.map((day, index) => (
          <DayItem
            key={day.fullDate.toISOString()}
            day={day}
            index={index}
            selected={selectedDate === index}
            onSelect={handleSelect}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </motion.div>
  );
}

export default DaySelector;
