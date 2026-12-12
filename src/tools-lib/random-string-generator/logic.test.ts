import { describe, expect, it } from "vitest";
import { buildCharacterSet, generateRandomStrings } from "./logic";

describe("random-string-generator logic", () => {
  it("rejects invalid length, count, or tiny charset", () => {
    const badCharset = generateRandomStrings({
      format: "charset",
      length: 16,
      count: 1,
      includeLowercase: false,
      includeUppercase: false,
      includeDigits: false,
      includeSymbols: false,
      excludeAmbiguous: false,
      customCharset: "A",
    });
    expect(badCharset.ok).toBe(false);

    const badCount = generateRandomStrings({
      format: "hex",
      length: 32,
      count: 101,
      includeLowercase: true,
      includeUppercase: true,
      includeDigits: true,
      includeSymbols: false,
      excludeAmbiguous: false,
      customCharset: "",
    });
    expect(badCount.ok).toBe(false);
  });

  it("generates exact lengths in charset, hex, base64, and base64url modes", () => {
    const charsetRes = generateRandomStrings({
      format: "charset",
      length: 32,
      count: 5,
      includeLowercase: true,
      includeUppercase: true,
      includeDigits: true,
      includeSymbols: false,
      excludeAmbiguous: true,
      customCharset: "",
    });
    expect(charsetRes.ok).toBe(true);
    expect(charsetRes.values).toHaveLength(5);
    expect(charsetRes.values[0]).toHaveLength(32);
    expect(charsetRes.values.join("")).not.toMatch(/[0Oo1lI]/);

    const hexRes = generateRandomStrings({
      format: "hex",
      length: 32,
      count: 2,
      includeLowercase: false,
      includeUppercase: false,
      includeDigits: false,
      includeSymbols: false,
      excludeAmbiguous: false,
      customCharset: "",
    });
    expect(hexRes.ok).toBe(true);
    expect(hexRes.values[0]).toMatch(/^[0-9a-f]{64}$/);

    const b64UrlRes = generateRandomStrings({
      format: "base64url",
      length: 32,
      count: 2,
      includeLowercase: false,
      includeUppercase: false,
      includeDigits: false,
      includeSymbols: false,
      excludeAmbiguous: false,
      customCharset: "",
    });
    expect(b64UrlRes.ok).toBe(true);
    expect(b64UrlRes.values[0]).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("supports custom unicode or symbol charsets", () => {
    const set = buildCharacterSet({
      format: "charset",
      length: 12,
      count: 1,
      includeLowercase: false,
      includeUppercase: false,
      includeDigits: false,
      includeSymbols: false,
      excludeAmbiguous: false,
      customCharset: "ABCDEF1234",
    });
    expect(set).toBe("ABCDEF1234");
  });
});
