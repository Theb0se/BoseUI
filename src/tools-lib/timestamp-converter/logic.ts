export type TimestampUnitMode = "auto" | "seconds" | "milliseconds";

export interface TimestampConvertOptions {
  unitMode: TimestampUnitMode;
  timeZone: string;
  nowMs?: number;
}

export interface TimestampConvertResult {
  ok: boolean;
  output: string;
  detectedKind?: "seconds" | "milliseconds" | "iso-or-date";
  epochSeconds?: number;
  epochMs?: number;
  isoUtc?: string;
  utcString?: string;
  localString?: string;
  zoneString?: string;
  timeZone?: string;
  relative?: string;
  error?: string;
  durationMs: number;
}

export function isValidIanaTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function formatRelativeTime(targetMs: number, referenceMs: number): string {
  const diffSec = Math.round((targetMs - referenceMs) / 1000);
  const absSec = Math.abs(diffSec);

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (absSec < 60) return rtf.format(diffSec, "second");
  const diffMin = Math.round(diffSec / 60);
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, "minute");
  const diffHour = Math.round(diffMin / 60);
  if (Math.abs(diffHour) < 24) return rtf.format(diffHour, "hour");
  const diffDay = Math.round(diffHour / 24);
  if (Math.abs(diffDay) < 30) return rtf.format(diffDay, "day");
  const diffMonth = Math.round(diffDay / 30);
  if (Math.abs(diffMonth) < 12) return rtf.format(diffMonth, "month");
  const diffYear = Math.round(diffDay / 365);
  return rtf.format(diffYear, "year");
}

export function convertTimestamp(
  input: string,
  options: TimestampConvertOptions
): TimestampConvertResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const trimmed = input.trim();

  if (!trimmed) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return { ok: true, output: "", durationMs: Math.max(0, end - start) };
  }

  const tz = options.timeZone.trim() || "UTC";
  if (!isValidIanaTimeZone(tz)) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      output: "",
      error: `Invalid IANA time zone "${tz}". Try e.g. UTC, America/New_York, Europe/London, or Asia/Kolkata.`,
      durationMs: Math.max(0, end - start),
    };
  }

  let dateMs: number;
  let detectedKind: "seconds" | "milliseconds" | "iso-or-date";

  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: false,
        output: "",
        error: "Numeric timestamp is out of finite range.",
        durationMs: Math.max(0, end - start),
      };
    }

    if (options.unitMode === "seconds") {
      detectedKind = "seconds";
      dateMs = Math.round(num * 1000);
    } else if (options.unitMode === "milliseconds") {
      detectedKind = "milliseconds";
      dateMs = Math.round(num);
    } else {
      // Auto-detect: values >= 1e11 (or >= 11 integer digits) are treated as milliseconds
      if (Math.abs(num) >= 1e11) {
        detectedKind = "milliseconds";
        dateMs = Math.round(num);
      } else {
        detectedKind = "seconds";
        dateMs = Math.round(num * 1000);
      }
    }
  } else {
    const parsed = Date.parse(trimmed);
    if (Number.isNaN(parsed)) {
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: false,
        output: "",
        error: "Could not parse input as a Unix timestamp or ISO 8601 / RFC date string.",
        durationMs: Math.max(0, end - start),
      };
    }
    detectedKind = "iso-or-date";
    dateMs = parsed;
  }

  const d = new Date(dateMs);
  if (Number.isNaN(d.getTime())) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      output: "",
      error: "Timestamp falls outside ECMAScript Date bounds (±8.64e15 ms).",
      durationMs: Math.max(0, end - start),
    };
  }

  const epochMs = d.getTime();
  const epochSeconds = Math.floor(epochMs / 1000);
  const isoUtc = d.toISOString();
  const utcString = d.toUTCString();
  const localString = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "long",
  }).format(d);
  const zoneString = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).format(d);
  const relative = formatRelativeTime(epochMs, options.nowMs ?? Date.now());

  const output = [
    `Detected:      ${detectedKind}`,
    `Unix Seconds:  ${epochSeconds}`,
    `Unix Ms:       ${epochMs}`,
    `ISO 8601:      ${isoUtc}`,
    `RFC / UTC:     ${utcString}`,
    `${tz}:`.padEnd(15, " ") + zoneString,
    `Relative:      ${relative}`,
  ].join("\n");

  const end = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    ok: true,
    output,
    detectedKind,
    epochSeconds,
    epochMs,
    isoUtc,
    utcString,
    localString,
    zoneString,
    timeZone: tz,
    relative,
    durationMs: Math.max(0, end - start),
  };
}
