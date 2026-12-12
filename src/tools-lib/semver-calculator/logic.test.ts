import { describe, expect, it } from "vitest";
import {
  bumpSemVer,
  compareSemVer,
  explainSemVerRange,
  parseSemVer,
  satisfiesSemVerRange,
} from "./logic";

describe("semver-calculator logic", () => {
  it("enforces full SemVer 2.0.0 §11 precedence ladder", () => {
    const ladder = [
      "1.0.0-alpha",
      "1.0.0-alpha.1",
      "1.0.0-alpha.beta",
      "1.0.0-beta",
      "1.0.0-beta.2",
      "1.0.0-beta.11",
      "1.0.0-rc.1",
      "1.0.0",
    ];
    for (let i = 0; i < ladder.length - 1; i++) {
      expect(compareSemVer(ladder[i], ladder[i + 1])).toBe(-1);
      expect(compareSemVer(ladder[i + 1], ladder[i])).toBe(1);
    }
    // Build metadata is ignored in precedence
    expect(compareSemVer("1.0.0+20130313", "1.0.0+exp.sha.5114f85")).toBe(0);
  });

  it("rejects invalid versions with leading zeroes", () => {
    expect(() => parseSemVer("01.2.3")).toThrow();
    expect(() => parseSemVer("1.2.3-01")).toThrow();
  });

  it("bumps major, minor, patch, premajor, and prerelease identifiers", () => {
    expect(bumpSemVer("1.4.2", "major")).toBe("2.0.0");
    expect(bumpSemVer("1.4.2", "minor")).toBe("1.5.0");
    expect(bumpSemVer("1.4.2", "patch")).toBe("1.4.3");
    expect(bumpSemVer("1.4.2", "premajor", "rc")).toBe("2.0.0-rc.0");
    expect(bumpSemVer("1.4.2-alpha.0", "prerelease")).toBe("1.4.2-alpha.1");
    expect(bumpSemVer("1.4.2-alpha.1", "patch")).toBe("1.4.2");
  });

  it("evaluates npm ranges (^, ~, >=, ||, hyphen, x-range) and prerelease rules", () => {
    expect(satisfiesSemVerRange("1.8.3", "^1.2.3")).toBe(true);
    expect(satisfiesSemVerRange("2.0.0", "^1.2.3")).toBe(false);
    expect(satisfiesSemVerRange("0.2.5", "^0.2.3")).toBe(true);
    expect(satisfiesSemVerRange("0.3.0", "^0.2.3")).toBe(false);

    expect(satisfiesSemVerRange("1.2.9", "~1.2.3")).toBe(true);
    expect(satisfiesSemVerRange("1.3.0", "~1.2.3")).toBe(false);

    expect(satisfiesSemVerRange("1.5.0", "1.2.3 - 2.3.4")).toBe(true);
    expect(satisfiesSemVerRange("2.4.0", "1.2.3 - 2.3.4")).toBe(false);
    expect(satisfiesSemVerRange("1.9.0", "1.x || >=3.0.0")).toBe(true);
    expect(satisfiesSemVerRange("3.0.1", "1.x || >=3.0.0")).toBe(true);

    // Prerelease opt-in rule
    expect(satisfiesSemVerRange("2.0.0-alpha.1", "^1.2.3")).toBe(false);
    expect(satisfiesSemVerRange("1.2.3-alpha.2", ">=1.2.3-alpha.1 <2.0.0")).toBe(true);

    expect(explainSemVerRange("^1.2.3")).toContain(">= 1.2.3");
  });
});
