import { describe, expect, it } from "vitest";
import {
  computeTwosComplement,
  convertNumberBase,
  parseBigIntInBase,
} from "./logic";

describe("number-base-converter logic", () => {
  it("handles empty input", () => {
    const res = convertNumberBase("", {
      sourceBase: 10,
      customTargetBase: 36,
      grouping: "none",
      includePrefix: false,
    });
    expect(res.ok).toBe(true);
    expect(res.output).toBe("");
  });

  it("round-trips arbitrarily large BigInt integers across base 2..36", () => {
    const huge = "12345678901234567890123456789012345678901234567890";
    const to36 = convertNumberBase(huge, {
      sourceBase: 10,
      customTargetBase: 36,
      grouping: "none",
      includePrefix: false,
    });
    expect(to36.ok).toBe(true);
    expect(parseBigIntInBase(to36.custom, 36).toString(10)).toBe(huge);
    expect(parseBigIntInBase(to36.hex, 16).toString(10)).toBe(huge);
    expect(parseBigIntInBase(to36.binary, 2).toString(10)).toBe(huge);
  });

  it("supports negative values, grouping, prefixes, and two's complement views", () => {
    const res = convertNumberBase("-42", {
      sourceBase: 10,
      customTargetBase: 12,
      grouping: "4bit",
      includePrefix: true,
    });
    expect(res.ok).toBe(true);
    expect(res.binary).toBe("-0b0010 1010");
    expect(res.hex).toBe("-0x2A");

    const tc = computeTwosComplement(BigInt(-1));
    expect(tc[0].hex).toBe("0xFF");
    expect(tc[0].binary).toBe("1111 1111");
    expect(tc[3].hex).toBe("0xFFFFFFFFFFFFFFFF");
  });

  it("reports clear errors for invalid digits", () => {
    const badOctal = convertNumberBase("89", {
      sourceBase: 8,
      customTargetBase: 16,
      grouping: "none",
      includePrefix: false,
    });
    expect(badOctal.ok).toBe(false);
    expect(badOctal.error).toContain("Invalid digit");
  });
});
