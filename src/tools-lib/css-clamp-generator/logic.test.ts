import { describe, expect, it } from "vitest";
import {
  computeCssClamp,
  evaluateClampAtViewport,
  generateFluidTypeScale,
} from "./logic";

describe("css-clamp-generator logic", () => {
  it("computes exact rem + vw clamp expression and viewport evaluations", () => {
    // 16px at 320px -> 32px at 1280px (delta 16px over 960px)
    // slope = 16 / 960 * 100 = 1.6667vw
    // intercept = 16 - 3.2 * 1.6667 = 10.6667px = 0.6667rem
    const res = computeCssClamp({
      minSize: 16,
      maxSize: 32,
      minViewport: 320,
      maxViewport: 1280,
      unit: "px",
      rootSize: 16,
    });
    expect(res.ok).toBe(true);
    expect(res.clampCss).toBe("clamp(1rem, calc(0.6667rem + 1.6667vw), 2rem)");
    expect(
      evaluateClampAtViewport(
        {
          minSize: 16,
          maxSize: 32,
          minViewport: 320,
          maxViewport: 1280,
          unit: "px",
          rootSize: 16,
        },
        320
      )
    ).toBeCloseTo(16, 1);
    expect(
      evaluateClampAtViewport(
        {
          minSize: 16,
          maxSize: 32,
          minViewport: 320,
          maxViewport: 1280,
          unit: "px",
          rootSize: 16,
        },
        800
      )
    ).toBeCloseTo(24, 1);
    expect(
      evaluateClampAtViewport(
        {
          minSize: 16,
          maxSize: 32,
          minViewport: 320,
          maxViewport: 1280,
          unit: "px",
          rootSize: 16,
        },
        1600
      )
    ).toBe(32);
  });

  it("supports rem unit inputs and rejects invalid viewport ranges", () => {
    const remRes = computeCssClamp({
      minSize: 1,
      maxSize: 2,
      minViewport: 375,
      maxViewport: 1280,
      unit: "rem",
      rootSize: 16,
    });
    expect(remRes.ok).toBe(true);
    expect(remRes.minPx).toBe(16);
    expect(remRes.maxPx).toBe(32);

    const invalid = computeCssClamp({
      minSize: 16,
      maxSize: 32,
      minViewport: 1280,
      maxViewport: 320,
      unit: "px",
      rootSize: 16,
    });
    expect(invalid.ok).toBe(false);
  });

  it("generates a full fluid type scale from base sizes and ratios", () => {
    const scale = generateFluidTypeScale({
      baseMinPx: 16,
      baseMaxPx: 18,
      minRatio: 1.2,
      maxRatio: 1.25,
      minViewport: 375,
      maxViewport: 1280,
      rootSize: 16,
    });
    expect(scale.length).toBeGreaterThanOrEqual(6);
    expect(scale.find((s) => s.token === "--text-base")?.clampCss).toContain("clamp(");
  });
});
