import { describe, expect, it } from "vitest";
import {
  COMMON_REGEX_PATTERNS,
  evaluateRegexSync,
  explainRegexTokens,
  sanitizeFlags,
} from "./logic";

describe("regex-tester logic", () => {
  it("handles empty pattern and empty test string", () => {
    const res = evaluateRegexSync({
      pattern: "",
      flags: "g",
      testString: "hello",
    });
    expect(res.ok).toBe(true);
    expect(res.matches).toEqual([]);
  });

  it("extracts positional and named capture groups and computes replacement", () => {
    const res = evaluateRegexSync({
      pattern: "(?<method>GET|POST) \\/users\\/(?<id>\\d+)",
      flags: "g",
      testString: "GET /users/42\nPOST /users/99",
      replacement: "$<method> -> #$2",
    });
    expect(res.ok).toBe(true);
    expect(res.matches).toHaveLength(2);
    expect(res.matches[0].namedGroups).toEqual({ method: "GET", id: "42" });
    expect(res.matches[1].groups).toEqual(["POST", "99"]);
    expect(res.replaced).toBe("GET -> #42\nPOST -> #99");
  });

  it("reports invalid regex syntax without throwing", () => {
    const res = evaluateRegexSync({
      pattern: "([unclosed",
      flags: "g",
      testString: "test",
    });
    expect(res.ok).toBe(false);
    expect(res.error).toBeTruthy();
  });

  it("handles unicode matches and zero-length matches without infinite loops", () => {
    const res = evaluateRegexSync({
      pattern: "\\p{Emoji_Presentation}",
      flags: "gu",
      testString: "Hi 🚀 and 🎉!",
    });
    expect(res.ok).toBe(true);
    expect(res.matches.map((m) => m.match)).toEqual(["🚀", "🎉"]);

    const zeroLen = evaluateRegexSync({
      pattern: "a*",
      flags: "g",
      testString: "bbb",
    });
    expect(zeroLen.ok).toBe(true);
    expect(zeroLen.matches.length).toBeLessThanOrEqual(4);
  });

  it("explains tokens, sanitizes flags, and validates common pattern samples", () => {
    expect(sanitizeFlags("zgmiux")).toBe("gimu");
    const notes = explainRegexTokens("^(?<id>\\d+)$");
    expect(notes.some((n) => n.token === "^")).toBe(true);
    expect(notes.some((n) => n.token === "(?<name>...)")).toBe(true);

    for (const preset of COMMON_REGEX_PATTERNS) {
      const res = evaluateRegexSync({
        pattern: preset.pattern,
        flags: preset.flags,
        testString: preset.sample,
      });
      expect(res.ok).toBe(true);
      expect(res.matches.length).toBeGreaterThan(0);
    }
  });
});
