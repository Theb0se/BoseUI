import { describe, expect, it } from "vitest";
import { convertPxRemCss, formatCssNumber } from "./logic";

describe("px-rem-converter logic", () => {
  it("handles empty input and bare numbers", () => {
    const empty = convertPxRemCss("", {
      direction: "px-to-rem",
      targetUnit: "rem",
      rootSize: 16,
      parentSize: 16,
      skipOnePx: true,
      precision: 4,
    });
    expect(empty.ok).toBe(true);
    expect(empty.output).toBe("");

    const bare = convertPxRemCss("24", {
      direction: "px-to-rem",
      targetUnit: "rem",
      rootSize: 16,
      parentSize: 16,
      skipOnePx: true,
      precision: 4,
    });
    expect(bare.output).toBe("1.5rem");
  });

  it("converts bulk CSS block and optionally preserves 1px borders", () => {
    const css = ".card {\n  padding: 24px 16px;\n  border: 1px solid #ccc;\n  margin: 0px;\n}";
    const res = convertPxRemCss(css, {
      direction: "px-to-rem",
      targetUnit: "rem",
      rootSize: 16,
      parentSize: 16,
      skipOnePx: true,
      precision: 4,
    });
    expect(res.ok).toBe(true);
    expect(res.output).toContain("padding: 1.5rem 1rem;");
    expect(res.output).toContain("border: 1px solid #ccc;");
    expect(res.output).toContain("margin: 0;");
  });

  it("round-trips px -> rem -> px cleanly", () => {
    const input = "font-size: 18px; line-height: 28px;";
    const toRem = convertPxRemCss(input, {
      direction: "px-to-rem",
      targetUnit: "rem",
      rootSize: 16,
      parentSize: 16,
      skipOnePx: false,
      precision: 4,
    });
    expect(toRem.output).toBe("font-size: 1.125rem; line-height: 1.75rem;");

    const backToPx = convertPxRemCss(toRem.output, {
      direction: "rem-to-px",
      targetUnit: "rem",
      rootSize: 16,
      parentSize: 16,
      skipOnePx: false,
      precision: 4,
    });
    expect(backToPx.output).toBe(input);
  });

  it("rejects non-positive base font sizes", () => {
    const res = convertPxRemCss("16px", {
      direction: "px-to-rem",
      targetUnit: "rem",
      rootSize: 0,
      parentSize: 16,
      skipOnePx: true,
      precision: 4,
    });
    expect(res.ok).toBe(false);
    expect(formatCssNumber(1.25000001, 4)).toBe("1.25");
  });
});
