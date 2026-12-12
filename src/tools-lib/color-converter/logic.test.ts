import { describe, expect, it } from "vitest";
import {
  computeWcagContrast,
  formatAllColorFormats,
  parseColor,
  suggestNearestPassingColor,
} from "./logic";

describe("color-converter logic", () => {
  it("returns null on empty or invalid color strings", () => {
    expect(parseColor("")).toBeNull();
    expect(parseColor("not-a-color")).toBeNull();
  });

  it("parses HEX, RGB, HSL, and OKLCH formats accurately", () => {
    const fromHex = parseColor("#3b82f6");
    expect(fromHex).toEqual({ r: 59, g: 130, b: 246, a: 1 });

    const fromShortHex = parseColor("#fff");
    expect(fromShortHex).toEqual({ r: 255, g: 255, b: 255, a: 1 });

    const fromRgb = parseColor("rgb(59, 130, 246)");
    expect(fromRgb).toEqual({ r: 59, g: 130, b: 246, a: 1 });

    const fromHsl = parseColor("hsl(217, 91%, 60%)");
    expect(fromHsl?.r).toBeGreaterThan(50);
    expect(fromHsl?.b).toBeGreaterThan(230);

    const formats = formatAllColorFormats(fromHex!);
    const roundTripOklch = parseColor(formats.oklch);
    expect(roundTripOklch).not.toBeNull();
    expect(Math.abs(roundTripOklch!.r - 59)).toBeLessThanOrEqual(2);
    expect(Math.abs(roundTripOklch!.g - 130)).toBeLessThanOrEqual(2);
    expect(Math.abs(roundTripOklch!.b - 246)).toBeLessThanOrEqual(2);
  });

  it("computes exact WCAG 2 contrast ratios for black/white and grays", () => {
    const black = parseColor("#000000")!;
    const white = parseColor("#ffffff")!;
    const maxReport = computeWcagContrast(black, white);
    expect(maxReport.ratio).toBe(21);
    expect(maxReport.aaNormal).toBe(true);
    expect(maxReport.aaaNormal).toBe(true);

    const sameReport = computeWcagContrast(white, white);
    expect(sameReport.ratio).toBe(1);
    expect(sameReport.aaLarge).toBe(false);
  });

  it("suggests a passing AA color when foreground fails contrast", () => {
    const lightGray = parseColor("#9ca3af")!;
    const white = parseColor("#ffffff")!;
    const before = computeWcagContrast(lightGray, white);
    expect(before.aaNormal).toBe(false);

    const suggestion = suggestNearestPassingColor(lightGray, white, 4.5);
    expect(suggestion).not.toBeNull();
    expect(suggestion!.ratio).toBeGreaterThanOrEqual(4.5);
  });
});
