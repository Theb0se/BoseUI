"use client";

import React, {
  memo,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PickerColumn {
  id: string;
  label?: string;
  options: string[];
  defaultIndex?: number;
}

export interface PickerWheelProps {
  /** Columns rendered side by side inside the drum */
  columns?: PickerColumn[];
  /** Fired when the user changes any column */
  onChange?: (selectedValues: Record<string, string>) => void;
  /** Title shown above the drum */
  title?: string;
  className?: string;
}

const ITEM_HEIGHT = 36;
const WHEEL_HEIGHT = 180;
const PADDING = (WHEEL_HEIGHT - ITEM_HEIGHT) / 2;
const SPRING = { type: "spring", stiffness: 420, damping: 38 } as const;

const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

const DAY_COUNT = 14;
const PLACEHOLDER_DAYS = Array.from({ length: DAY_COUNT }, (_, i) =>
  i === 0 ? "Today" : `In ${i} day${i > 1 ? "s" : ""}`
);

const TIME_COLUMNS: PickerColumn[] = [
  {
    id: "hour",
    label: "Hour",
    options: Array.from({ length: 12 }, (_, i) => pad(i + 1)),
    defaultIndex: 8,
  },
  { id: "minute", label: "Minute", options: ["00", "15", "30", "45"], defaultIndex: 2 },
  { id: "period", label: "AM or PM", options: ["AM", "PM"] },
];

/** Real dates are filled in after mount, so server and client markup match. */
function useDefaultColumns(): PickerColumn[] {
  const [days, setDays] = useState(PLACEHOLDER_DAYS);

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    setDays(
      PLACEHOLDER_DAYS.map((_, i) => {
        if (i === 0) return "Today";
        const date = new Date();
        date.setDate(date.getDate() + i);
        return format.format(date);
      })
    );
  }, []);

  return [{ id: "day", label: "Day", options: days }, ...TIME_COLUMNS];
}

interface ItemProps {
  id: string;
  text: string;
  index: number;
  selected: boolean;
  y: MotionValue<number>;
  flat: boolean;
  onPick: (index: number) => void;
}

function Item({ id, text, index, selected, y, flat, onPick }: ItemProps) {
  // Distance from the centre in rows, updated live while dragging
  const distance = useTransform(y, (v) => index + v / ITEM_HEIGHT);
  const rotateX = useTransform(distance, (d) => clamp(d * -20, -70, 70));
  const scale = useTransform(distance, (d) => Math.max(0.82, 1 - Math.abs(d) * 0.07));
  const opacity = useTransform(distance, (d) => Math.max(0.2, 1 - Math.abs(d) * 0.35));

  return (
    <motion.div
      id={id}
      role="option"
      aria-selected={selected}
      onClick={() => onPick(index)}
      style={{
        height: ITEM_HEIGHT,
        opacity,
        ...(flat ? {} : { rotateX, scale, transformPerspective: 300 }),
      }}
      className={cn(
        "flex items-center justify-center px-1 text-sm tabular-nums transition-colors",
        selected
          ? "font-semibold text-neutral-950 dark:text-white"
          : "font-medium text-neutral-500 dark:text-neutral-400"
      )}
    >
      <span className="truncate">{text}</span>
    </motion.div>
  );
}

interface ColumnProps {
  column: PickerColumn;
  selected: number;
  flat: boolean;
  onSelect: (columnId: string, index: number) => void;
}

const Column = memo(function Column({ column, selected, flat, onSelect }: ColumnProps) {
  const baseId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const y = useMotionValue(-selected * ITEM_HEIGHT);
  const last = column.options.length - 1;

  // Updated synchronously so rapid wheel or key events never read a stale index
  const current = useRef(selected);
  current.current = selected;

  const drag = useRef<{
    startY: number;
    origin: number;
    lastY: number;
    lastTime: number;
    velocity: number;
  } | null>(null);
  const dragged = useRef(false);

  const snap = useCallback(
    (index: number) =>
      animate(y, -index * ITEM_HEIGHT, flat ? { duration: 0 } : SPRING),
    [y, flat]
  );

  useEffect(() => {
    const controls = snap(selected);
    return () => controls.stop();
  }, [selected, snap]);

  const pick = useCallback(
    (index: number) => {
      const next = clamp(index, 0, last);
      current.current = next;
      onSelect(column.id, next);
      snap(next);
    },
    [column.id, last, onSelect, snap]
  );

  // React's onWheel is passive, so preventDefault needs a native listener
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let total = 0;
    let lastTime = 0;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.timeStamp - lastTime > 150) total = 0;
      lastTime = e.timeStamp;
      const delta = e.deltaY * (e.deltaMode === 1 ? ITEM_HEIGHT : 1);
      // Cap each event at one row, so a mouse notch never skips
      total += clamp(delta, -ITEM_HEIGHT, ITEM_HEIGHT);
      // Accumulate so trackpads don't race through the list
      const steps = Math.trunc(total / ITEM_HEIGHT);
      if (steps) {
        total -= steps * ITEM_HEIGHT;
        pick(current.current + steps);
      }
    };

    node.addEventListener("wheel", handleWheel, { passive: false });
    return () => node.removeEventListener("wheel", handleWheel);
  }, [pick]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    y.stop();
    dragged.current = false;
    drag.current = {
      startY: e.clientY,
      origin: y.get(),
      lastY: e.clientY,
      lastTime: e.timeStamp,
      velocity: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const offset = e.clientY - d.startY;
    // Capture only once it's clearly a drag, so plain clicks still work
    if (!dragged.current) {
      if (Math.abs(offset) < 4) return;
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    d.velocity = (e.clientY - d.lastY) / Math.max(1, e.timeStamp - d.lastTime);
    d.lastY = e.clientY;
    d.lastTime = e.timeStamp;

    const raw = d.origin + offset;
    const bounded = clamp(raw, -last * ITEM_HEIGHT, 0);
    y.set(bounded + (raw - bounded) * 0.25); // rubber band past the ends
  };

  const handlePointerEnd = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    // A pause before release means no flick
    const velocity = e.timeStamp - d.lastTime > 80 ? 0 : d.velocity;
    const projected = y.get() + velocity * 120;
    if (dragged.current) pick(Math.round(-projected / ITEM_HEIGHT));
    else snap(current.current);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const targets: Record<string, number> = {
      ArrowUp: current.current - 1,
      ArrowDown: current.current + 1,
      PageUp: current.current - 5,
      PageDown: current.current + 5,
      Home: 0,
      End: last,
    };
    if (!(e.key in targets)) return;
    e.preventDefault();
    pick(targets[e.key]);
  };

  return (
    <div
      ref={ref}
      role="listbox"
      tabIndex={0}
      aria-label={column.label ?? column.id}
      aria-activedescendant={`${baseId}-${selected}`}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={(e) => {
        if (!dragged.current) handlePointerEnd(e);
      }}
      className={cn(
        "relative h-full min-w-0 flex-1 cursor-grab touch-none overflow-hidden rounded-lg outline-none",
        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 active:cursor-grabbing",
        column.id === "day" && "flex-[2.4]"
      )}
    >
      <motion.div style={{ y, paddingTop: PADDING }}>
        {column.options.map((text, index) => (
          <Item
            key={index}
            id={`${baseId}-${index}`}
            text={text}
            index={index}
            selected={index === selected}
            y={y}
            flat={flat}
            onPick={(i) => {
              if (!dragged.current) pick(i);
            }}
          />
        ))}
      </motion.div>
    </div>
  );
});

export function PickerWheel({
  columns: customColumns,
  onChange,
  title = "Schedule deployment",
  className,
}: PickerWheelProps) {
  const defaultColumns = useDefaultColumns();
  const columns = customColumns ?? defaultColumns;
  const flat = useReducedMotion() ?? false;

  const [indices, setIndices] = useState<Record<string, number>>({});
  const indicesRef = useRef(indices);
  const columnsRef = useRef(columns);
  const onChangeRef = useRef(onChange);
  columnsRef.current = columns;
  onChangeRef.current = onChange;

  // Falls back to the default and stays in range if `columns` changes
  const indexOf = (col: PickerColumn, state: Record<string, number>) =>
    clamp(state[col.id] ?? col.defaultIndex ?? 0, 0, Math.max(0, col.options.length - 1));

  const select = useCallback((columnId: string, index: number) => {
    const column = columnsRef.current.find((c) => c.id === columnId);
    if (!column || indexOf(column, indicesRef.current) === index) return;

    const next = { ...indicesRef.current, [columnId]: index };
    indicesRef.current = next;
    setIndices(next);
    // Called outside the state updater so it never double-fires in Strict Mode
    onChangeRef.current?.(
      Object.fromEntries(
        columnsRef.current.map((c) => [c.id, c.options[indexOf(c, next)] ?? ""])
      )
    );
  }, []);

  const summary = columns
    .map((col) => col.options[indexOf(col, indices)])
    .join(" ");

  return (
    <div
      className={cn(
        "w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm",
        "dark:border-neutral-800 dark:bg-neutral-950",
        className
      )}
    >
      <div className="mb-3 px-1">
        <h3 className="flex items-center gap-1.5 text-sm font-medium text-neutral-500 dark:text-neutral-400">
          <Clock aria-hidden="true" className="h-4 w-4" />
          {title}
        </h3>
        <p
          aria-live="polite"
          className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-neutral-950 dark:text-white"
        >
          {summary}
        </p>
      </div>

      <div
        style={{ height: WHEEL_HEIGHT }}
        className="relative select-none rounded-2xl bg-neutral-100/70 px-2 dark:bg-neutral-900"
      >
        <div
          aria-hidden="true"
          style={{ top: PADDING, height: ITEM_HEIGHT }}
          className="pointer-events-none absolute inset-x-2 rounded-xl bg-white shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-800 dark:ring-neutral-700"
        />
        <div className="relative flex h-full gap-1 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]">
          {columns.map((col) => (
            <Column
              key={col.id}
              column={col}
              selected={indexOf(col, indices)}
              flat={flat}
              onSelect={select}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default PickerWheel;