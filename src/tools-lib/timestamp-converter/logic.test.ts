import { describe, expect, it } from "vitest";
import { convertTimestamp, isValidIanaTimeZone } from "./logic";

describe("timestamp-converter logic", () => {
  it("handles empty input", () => {
    const res = convertTimestamp("", { unitMode: "auto", timeZone: "UTC" });
    expect(res.ok).toBe(true);
    expect(res.output).toBe("");
  });

  it("auto-detects Unix seconds vs milliseconds", () => {
    const sec = convertTimestamp("1735689600", {
      unitMode: "auto",
      timeZone: "UTC",
      nowMs: 1735689600000,
    });
    expect(sec.ok).toBe(true);
    expect(sec.detectedKind).toBe("seconds");
    expect(sec.isoUtc).toBe("2025-01-01T00:00:00.000Z");

    const ms = convertTimestamp("1735689600123", {
      unitMode: "auto",
      timeZone: "UTC",
      nowMs: 1735689600000,
    });
    expect(ms.ok).toBe(true);
    expect(ms.detectedKind).toBe("milliseconds");
    expect(ms.isoUtc).toBe("2025-01-01T00:00:00.123Z");
  });

  it("round-trips ISO 8601 strings to epoch seconds and ms", () => {
    const res = convertTimestamp("2026-12-12T10:58:09.000Z", {
      unitMode: "auto",
      timeZone: "Asia/Kolkata",
      nowMs: 1797073089000,
    });
    expect(res.ok).toBe(true);
    expect(res.detectedKind).toBe("iso-or-date");
    expect(res.epochMs).toBe(Date.parse("2026-12-12T10:58:09.000Z"));
    expect(res.zoneString).toContain("2026");
  });

  it("rejects invalid date strings and invalid time zones", () => {
    const badDate = convertTimestamp("not-a-timestamp", {
      unitMode: "auto",
      timeZone: "UTC",
    });
    expect(badDate.ok).toBe(false);

    const badTz = convertTimestamp("1735689600", {
      unitMode: "auto",
      timeZone: "Mars/Olympus",
    });
    expect(badTz.ok).toBe(false);
    expect(isValidIanaTimeZone("America/New_York")).toBe(true);
    expect(isValidIanaTimeZone("Mars/Olympus")).toBe(false);
  });
});
