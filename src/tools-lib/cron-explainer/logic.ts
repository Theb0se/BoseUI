export type CronDialect = "5-field" | "6-field";

export interface CronFieldBreakdown {
  field: string;
  raw: string;
  meaning: string;
  valuesCount: number;
}

export interface CronRunTime {
  isoUtc: string;
  zonedFormatted: string;
  relative: string;
}

export interface CronExplainResult {
  ok: boolean;
  normalizedExpression: string;
  description: string;
  usesDomAndDowOr: boolean;
  fields: CronFieldBreakdown[];
  nextRuns: CronRunTime[];
  error?: string;
  durationMs: number;
}

export const CRON_MACROS: Record<string, { five: string; six: string; desc: string }> = {
  "@yearly": { five: "0 0 1 1 *", six: "0 0 0 1 1 *", desc: "Once a year at midnight on Jan 1" },
  "@annually": { five: "0 0 1 1 *", six: "0 0 0 1 1 *", desc: "Once a year at midnight on Jan 1" },
  "@monthly": { five: "0 0 1 * *", six: "0 0 0 1 * *", desc: "Once a month at midnight on the 1st" },
  "@weekly": { five: "0 0 * * 0", six: "0 0 0 * * 0", desc: "Once a week at midnight on Sunday" },
  "@daily": { five: "0 0 * * *", six: "0 0 0 * * *", desc: "Once a day at midnight" },
  "@midnight": { five: "0 0 * * *", six: "0 0 0 * * *", desc: "Once a day at midnight" },
  "@hourly": { five: "0 * * * *", six: "0 0 * * * *", desc: "Once an hour at the beginning of the hour" },
};

export const CRON_PRESETS = [
  { label: "Every minute", expr5: "* * * * *", expr6: "0 * * * * *" },
  { label: "Every 15 minutes", expr5: "*/15 * * * *", expr6: "0 */15 * * * *" },
  { label: "Weekdays 9:00 AM", expr5: "0 9 * * 1-5", expr6: "0 0 9 * * 1-5" },
  { label: "Daily at midnight (@daily)", expr5: "@daily", expr6: "@daily" },
  { label: "1st of month 02:30", expr5: "30 2 1 * *", expr6: "0 30 2 1 * *" },
];

const MONTH_NAMES: Record<string, number> = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
};

const DOW_NAMES: Record<string, number> = {
  SUN: 0,
  MON: 1,
  TUE: 2,
  WED: 3,
  THU: 4,
  FRI: 5,
  SAT: 6,
};

const DOW_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_LABELS = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parseAtom(
  token: string,
  min: number,
  max: number,
  names?: Record<string, number>,
  mapSevenToZero = false
): number {
  const upper = token.trim().toUpperCase();
  let val: number;
  if (names && upper in names) {
    val = names[upper];
  } else if (/^\d+$/.test(upper)) {
    val = Number(upper);
    if (mapSevenToZero && val === 7) val = 0;
  } else {
    throw new Error(`invalid token "${token}"`);
  }
  if (val < min || val > max) {
    throw new Error(`value ${val} out of range ${min}-${max}`);
  }
  return val;
}

export function parseCronField(
  raw: string,
  fieldName: string,
  min: number,
  max: number,
  names?: Record<string, number>,
  mapSevenToZero = false
): { values: Set<number>; isWildcard: boolean; meaning: string } {
  const clean = raw.trim();
  if (!clean) {
    throw new Error(`${fieldName} field is empty.`);
  }
  if (clean === "*") {
    const values = new Set<number>();
    for (let i = min; i <= max; i++) values.add(i);
    return { values, isWildcard: true, meaning: `every ${fieldName.toLowerCase()}` };
  }

  const values = new Set<number>();
  const parts = clean.split(",");
  for (const part of parts) {
    if (!part) {
      throw new Error(`${fieldName} field ("${raw}") has an empty list item.`);
    }
    const slashParts = part.split("/");
    if (slashParts.length > 2) {
      throw new Error(`${fieldName} field ("${raw}") has multiple '/' step separators.`);
    }
    const [rangePart, stepStr] = slashParts;
    let step = 1;
    if (stepStr !== undefined) {
      if (!/^\d+$/.test(stepStr) || Number(stepStr) <= 0) {
        throw new Error(`${fieldName} field ("${raw}") has invalid step "${stepStr}".`);
      }
      step = Number(stepStr);
    }

    if (rangePart === "*") {
      for (let i = min; i <= max; i += step) values.add(i);
      continue;
    }

    const dashParts = rangePart.split("-");
    if (dashParts.length > 2) {
      throw new Error(`${fieldName} field ("${raw}") has invalid range "${rangePart}".`);
    }

    try {
      if (dashParts.length === 1) {
        const start = parseAtom(dashParts[0], min, max, names, mapSevenToZero);
        if (stepStr !== undefined) {
          for (let i = start; i <= max; i += step) values.add(i);
        } else {
          values.add(start);
        }
      } else {
        const start = parseAtom(dashParts[0], min, max, names, mapSevenToZero);
        const end = parseAtom(dashParts[1], min, max, names, mapSevenToZero);
        if (start <= end) {
          for (let i = start; i <= end; i += step) values.add(i);
        } else if (mapSevenToZero && end === 0) {
          // e.g. MON-SUN where SUN=0 or 7
          for (let i = start; i <= 7; i += step) values.add(i === 7 ? 0 : i);
        } else {
          throw new Error(`range start ${start} exceeds end ${end}`);
        }
      }
    } catch (err) {
      throw new Error(
        `${fieldName} field ("${raw}"): ${err instanceof Error ? err.message : "invalid syntax"}.`
      );
    }
  }

  let meaning = clean;
  if (clean.startsWith("*/")) {
    meaning = `every ${clean.slice(2)} ${fieldName.toLowerCase()}(s)`;
  } else if (fieldName === "Day of week") {
    const sorted = Array.from(values).sort((a, b) => a - b);
    meaning = sorted.map((d) => DOW_LABELS[d]).join(", ");
  } else if (fieldName === "Month") {
    const sorted = Array.from(values).sort((a, b) => a - b);
    meaning = sorted.map((m) => MONTH_LABELS[m]).join(", ");
  }

  return { values, isWildcard: false, meaning };
}

function getZonedDateParts(
  utcMs: number,
  dtf: Intl.DateTimeFormat
): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  dow: number;
} {
  const parts = dtf.formatToParts(new Date(utcMs));
  let year = 0,
    month = 0,
    day = 0,
    hour = 0,
    minute = 0,
    second = 0,
    dow = 0;

  for (const p of parts) {
    if (p.type === "year") year = Number(p.value);
    else if (p.type === "month") month = Number(p.value);
    else if (p.type === "day") day = Number(p.value);
    else if (p.type === "hour") hour = Number(p.value) % 24;
    else if (p.type === "minute") minute = Number(p.value);
    else if (p.type === "second") second = Number(p.value);
    else if (p.type === "weekday") {
      const upper = p.value.slice(0, 3).toUpperCase();
      dow = DOW_NAMES[upper] ?? 0;
    }
  }

  return { year, month, day, hour, minute, second, dow };
}

function buildHumanCronSummary(params: {
  dialect: CronDialect;
  sec: { isWildcard: boolean; meaning: string; values: Set<number> };
  min: { isWildcard: boolean; meaning: string; values: Set<number> };
  hour: { isWildcard: boolean; meaning: string; values: Set<number> };
  dom: { isWildcard: boolean; meaning: string; values: Set<number> };
  month: { isWildcard: boolean; meaning: string; values: Set<number> };
  dow: { isWildcard: boolean; meaning: string; values: Set<number> };
}): string {
  const parts: string[] = [];

  if (params.dialect === "6-field" && !params.sec.isWildcard) {
    parts.push(
      params.sec.values.size === 1
        ? `at second ${Array.from(params.sec.values)[0]}`
        : `at ${params.sec.meaning}`
    );
  }

  if (params.min.isWildcard && params.hour.isWildcard) {
    parts.push(params.dialect === "6-field" && params.sec.isWildcard ? "Every second" : "Every minute");
  } else if (!params.min.isWildcard && params.hour.isWildcard) {
    parts.push(`At ${params.min.meaning} past every hour`);
  } else if (params.min.values.size === 1 && params.hour.values.size === 1) {
    const h = String(Array.from(params.hour.values)[0]).padStart(2, "0");
    const m = String(Array.from(params.min.values)[0]).padStart(2, "0");
    parts.push(`At ${h}:${m}`);
  } else {
    parts.push(`At minute ${params.min.meaning}, hour ${params.hour.meaning}`);
  }

  if (!params.dom.isWildcard && !params.dow.isWildcard) {
    parts.push(
      `on day-of-month ${params.dom.meaning} OR on ${params.dow.meaning}`
    );
  } else if (!params.dom.isWildcard) {
    parts.push(`on day ${params.dom.meaning} of the month`);
  } else if (!params.dow.isWildcard) {
    parts.push(`on ${params.dow.meaning}`);
  }

  if (!params.month.isWildcard) {
    parts.push(`in ${params.month.meaning}`);
  }

  return parts.join(" ") + ".";
}

export function explainAndComputeCron(params: {
  expression: string;
  dialect: CronDialect;
  timeZone: string;
  fromMs?: number;
  count?: number;
}): CronExplainResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const trimmed = params.expression.trim();

  if (!trimmed) {
    return {
      ok: true,
      normalizedExpression: "",
      description: "",
      usesDomAndDowOr: false,
      fields: [],
      nextRuns: [],
      durationMs: 0,
    };
  }

  const tz = params.timeZone.trim() || "UTC";
  let partsDtf: Intl.DateTimeFormat;
  let displayDtf: Intl.DateTimeFormat;
  try {
    partsDtf = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
      hour12: false,
    });
    displayDtf = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZoneName: "short",
    });
  } catch {
    return {
      ok: false,
      normalizedExpression: trimmed,
      description: "",
      usesDomAndDowOr: false,
      fields: [],
      nextRuns: [],
      error: `Invalid IANA time zone "${tz}".`,
      durationMs: 0,
    };
  }

  const lower = trimmed.toLowerCase();
  const macro = CRON_MACROS[lower];
  const normalized = macro
    ? params.dialect === "6-field"
      ? macro.six
      : macro.five
    : trimmed;

  const tokens = normalized.split(/\s+/);
  const expectedCount = params.dialect === "6-field" ? 6 : 5;
  if (tokens.length !== expectedCount) {
    return {
      ok: false,
      normalizedExpression: normalized,
      description: "",
      usesDomAndDowOr: false,
      fields: [],
      nextRuns: [],
      error: `Expected ${expectedCount} fields for ${params.dialect} cron, found ${tokens.length}.`,
      durationMs: 0,
    };
  }

  try {
    const secToken = params.dialect === "6-field" ? tokens[0] : "0";
    const offset = params.dialect === "6-field" ? 1 : 0;

    const sec = parseCronField(secToken, "Second", 0, 59);
    const min = parseCronField(tokens[offset], "Minute", 0, 59);
    const hour = parseCronField(tokens[offset + 1], "Hour", 0, 23);
    const dom = parseCronField(tokens[offset + 2], "Day of month", 1, 31);
    const month = parseCronField(tokens[offset + 3], "Month", 1, 12, MONTH_NAMES);
    const dow = parseCronField(tokens[offset + 4], "Day of week", 0, 6, DOW_NAMES, true);

    const usesDomAndDowOr = !dom.isWildcard && !dow.isWildcard;
    const fields: CronFieldBreakdown[] = [
      ...(params.dialect === "6-field"
        ? [
            {
              field: "Second",
              raw: secToken,
              meaning: sec.meaning,
              valuesCount: sec.values.size,
            },
          ]
        : []),
      {
        field: "Minute",
        raw: tokens[offset],
        meaning: min.meaning,
        valuesCount: min.values.size,
      },
      {
        field: "Hour",
        raw: tokens[offset + 1],
        meaning: hour.meaning,
        valuesCount: hour.values.size,
      },
      {
        field: "Day of month",
        raw: tokens[offset + 2],
        meaning: dom.meaning,
        valuesCount: dom.values.size,
      },
      {
        field: "Month",
        raw: tokens[offset + 3],
        meaning: month.meaning,
        valuesCount: month.values.size,
      },
      {
        field: "Day of week",
        raw: tokens[offset + 4],
        meaning: dow.meaning,
        valuesCount: dow.values.size,
      },
    ];

    const description = macro
      ? macro.desc
      : buildHumanCronSummary({ dialect: params.dialect, sec, min, hour, dom, month, dow });

    // Compute next N runs in the target IANA time zone while handling DST cleanly
    const desiredCount = params.count ?? 10;
    const baseMs = params.fromMs ?? Date.now();
    const runs: CronRunTime[] = [];
    const secStepMode = params.dialect === "6-field" && !sec.values.has(0) || (params.dialect === "6-field" && sec.values.size > 1);
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

    let cursorMs = secStepMode
      ? Math.floor(baseMs / 1000) * 1000 + 1000
      : Math.floor(baseMs / 60_000) * 60_000 + 60_000;

    const maxSearchEnd = baseMs + 4 * 366 * 24 * 3600_000; // up to 4 years (covers Feb 29)
    let iterations = 0;
    const MAX_ITERATIONS = 120_000;

    const dateMatches = (p: ReturnType<typeof getZonedDateParts>) => {
      if (!month.values.has(p.month)) return false;
      if (usesDomAndDowOr) {
        return dom.values.has(p.day) || dow.values.has(p.dow);
      }
      return dom.values.has(p.day) && dow.values.has(p.dow);
    };

    while (
      runs.length < desiredCount &&
      cursorMs <= maxSearchEnd &&
      iterations < MAX_ITERATIONS
    ) {
      iterations++;
      const p = getZonedDateParts(cursorMs, partsDtf);

      if (!dateMatches(p)) {
        // Jump safely ahead toward next day without overshooting across DST (step 12h when far from midnight, or jump to next hour/day)
        const minutesLeftToday = (23 - p.hour) * 60 + (59 - p.minute);
        const jumpMin = Math.max(1, Math.min(minutesLeftToday + 1, 22 * 60));
        cursorMs += jumpMin * 60_000;
        if (secStepMode) {
          cursorMs = Math.floor(cursorMs / 60_000) * 60_000;
        }
        continue;
      }

      if (!hour.values.has(p.hour)) {
        // Jump at most 15 min when near end of hour, or up to 45 min safely
        const jumpMin = Math.max(1, Math.min(60 - p.minute, 45));
        cursorMs += jumpMin * 60_000;
        if (secStepMode) cursorMs = Math.floor(cursorMs / 60_000) * 60_000;
        continue;
      }

      if (!min.values.has(p.minute)) {
        cursorMs += 60_000;
        if (secStepMode) cursorMs = Math.floor(cursorMs / 60_000) * 60_000;
        continue;
      }

      if (!sec.values.has(p.second)) {
        cursorMs += 1000;
        continue;
      }

      const diffMin = Math.round((cursorMs - baseMs) / 60_000);
      const relative =
        Math.abs(diffMin) < 60
          ? rtf.format(diffMin, "minute")
          : Math.abs(diffMin) < 1440
            ? rtf.format(Math.round(diffMin / 60), "hour")
            : rtf.format(Math.round(diffMin / 1440), "day");

      runs.push({
        isoUtc: new Date(cursorMs).toISOString(),
        zonedFormatted: displayDtf.format(new Date(cursorMs)),
        relative,
      });

      cursorMs += secStepMode ? 1000 : 60_000;
    }

    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      normalizedExpression: normalized,
      description,
      usesDomAndDowOr,
      fields,
      nextRuns: runs,
      durationMs: Math.max(0, end - start),
    };
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      normalizedExpression: normalized,
      description: "",
      usesDomAndDowOr: false,
      fields: [],
      nextRuns: [],
      error: err instanceof Error ? err.message : "Invalid cron expression.",
      durationMs: Math.max(0, end - start),
    };
  }
}
