import { describe, expect, it } from "vitest";
import { explainAndComputeCron } from "./logic";

describe("cron-explainer logic", () => {
  it("explains macros, named ranges, and OR semantics between dom and dow", () => {
    const macro = explainAndComputeCron({
      expression: "@daily",
      dialect: "5-field",
      timeZone: "UTC",
      fromMs: Date.parse("2026-01-01T00:00:00Z"),
      count: 3,
    });
    expect(macro.ok).toBe(true);
    expect(macro.normalizedExpression).toBe("0 0 * * *");
    expect(macro.nextRuns[0].isoUtc).toBe("2026-01-02T00:00:00.000Z");

    const orExpr = explainAndComputeCron({
      expression: "0 9 15 JAN-MAR MON-FRI",
      dialect: "5-field",
      timeZone: "UTC",
      fromMs: Date.parse("2026-01-01T00:00:00Z"),
      count: 3,
    });
    expect(orExpr.ok).toBe(true);
    expect(orExpr.usesDomAndDowOr).toBe(true);
    expect(orExpr.description).toContain("OR");
  });

  it("reports exact failing field on invalid syntax", () => {
    const badHour = explainAndComputeCron({
      expression: "0 25 * * *",
      dialect: "5-field",
      timeZone: "UTC",
    });
    expect(badHour.ok).toBe(false);
    expect(badHour.error).toContain("Hour field");
  });

  it("handles DST spring-forward (skips nonexistent 02:30) and fall-back transitions", () => {
    // America/New_York springs forward on 2026-03-08 at 02:00 EST -> 03:00 EDT
    const springSkipped = explainAndComputeCron({
      expression: "30 2 * * *",
      dialect: "5-field",
      timeZone: "America/New_York",
      fromMs: Date.parse("2026-03-08T05:00:00Z"), // 00:00 EST on Mar 8
      count: 2,
    });
    expect(springSkipped.ok).toBe(true);
    // 2026-03-08 02:30 does not exist, so first run must be March 9 at 02:30 EDT (06:30Z)
    expect(springSkipped.nextRuns[0].isoUtc).toBe("2026-03-09T06:30:00.000Z");

    // Hourly across spring forward: 01:00 EST (06:00Z) -> 03:00 EDT (07:00Z)
    const springHourly = explainAndComputeCron({
      expression: "0 * * * *",
      dialect: "5-field",
      timeZone: "America/New_York",
      fromMs: Date.parse("2026-03-08T05:30:00Z"),
      count: 3,
    });
    expect(springHourly.nextRuns[0].zonedFormatted).toContain("01:00:00");
    expect(springHourly.nextRuns[1].zonedFormatted).toContain("03:00:00");

    // America/New_York falls back on 2026-11-01 at 02:00 EDT -> 01:00 EST
    const fallHourly = explainAndComputeCron({
      expression: "0 * * * *",
      dialect: "5-field",
      timeZone: "America/New_York",
      fromMs: Date.parse("2026-11-01T04:30:00Z"), // 00:30 EDT
      count: 4,
    });
    expect(fallHourly.nextRuns[0].isoUtc).toBe("2026-11-01T05:00:00.000Z"); // 01:00 EDT
    expect(fallHourly.nextRuns[1].isoUtc).toBe("2026-11-01T06:00:00.000Z"); // 01:00 EST
    expect(fallHourly.nextRuns[2].isoUtc).toBe("2026-11-01T07:00:00.000Z"); // 02:00 EST
  });

  it("supports 6-field cron with seconds", () => {
    const res = explainAndComputeCron({
      expression: "30 */5 * * * *",
      dialect: "6-field",
      timeZone: "UTC",
      fromMs: Date.parse("2026-01-01T00:00:00Z"),
      count: 2,
    });
    expect(res.ok).toBe(true);
    expect(res.nextRuns[0].isoUtc).toBe("2026-01-01T00:00:30.000Z");
    expect(res.nextRuns[1].isoUtc).toBe("2026-01-01T00:05:30.000Z");
  });
});
