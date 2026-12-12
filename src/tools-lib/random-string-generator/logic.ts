export type RandomOutputFormat = "charset" | "hex" | "base64" | "base64url";

export interface RandomStringOptions {
  format: RandomOutputFormat;
  length: number; // character length for charset, byte length for hex/base64/base64url
  count: number;
  includeLowercase: boolean;
  includeUppercase: boolean;
  includeDigits: boolean;
  includeSymbols: boolean;
  excludeAmbiguous: boolean;
  customCharset: string;
}

export interface RandomStringResult {
  ok: boolean;
  values: string[];
  output: string;
  effectiveCharsetLength?: number;
  error?: string;
  durationMs: number;
}

const CHAR_LOWER = "abcdefghijklmnopqrstuvwxyz";
const CHAR_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const CHAR_DIGITS = "0123456789";
const CHAR_SYMBOLS = "!@#$%^&*-_=+?";
const AMBIGUOUS = new Set(["0", "O", "o", "1", "l", "I"]);

function getCryptoBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
    return bytes;
  }
  throw new Error("Web Crypto crypto.getRandomValues is unavailable.");
}

export function buildCharacterSet(options: RandomStringOptions): string {
  let raw = "";
  if (options.customCharset.trim().length > 0) {
    raw = options.customCharset;
  } else {
    if (options.includeLowercase) raw += CHAR_LOWER;
    if (options.includeUppercase) raw += CHAR_UPPER;
    if (options.includeDigits) raw += CHAR_DIGITS;
    if (options.includeSymbols) raw += CHAR_SYMBOLS;
  }

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const ch of raw) {
    if (options.excludeAmbiguous && AMBIGUOUS.has(ch)) continue;
    if (!seen.has(ch)) {
      seen.add(ch);
      unique.push(ch);
    }
  }
  return unique.join("");
}

/**
 * Picks an unbiased random index in [0, maxExclusive) using rejection sampling
 * backed exclusively by crypto.getRandomValues.
 */
function cryptoRandomIndex(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const maxUint32 = 0x1_0000_0000;
  const limit = maxUint32 - (maxUint32 % maxExclusive);
  const buf = new Uint32Array(1);
  while (true) {
    globalThis.crypto.getRandomValues(buf);
    if (buf[0] < limit) {
      return buf[0] % maxExclusive;
    }
  }
}

function encodeBytes(bytes: Uint8Array, format: Exclude<RandomOutputFormat, "charset">): string {
  if (format === "hex") {
    let hex = "";
    for (let i = 0; i < bytes.length; i++) {
      hex += bytes[i].toString(16).padStart(2, "0");
    }
    return hex;
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary);
  if (format === "base64") return b64;
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function generateRandomStrings(
  options: RandomStringOptions
): RandomStringResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const count = Math.floor(options.count);
  const length = Math.floor(options.length);

  if (!Number.isFinite(count) || count < 1 || count > 100) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      values: [],
      output: "",
      error: "Count must be between 1 and 100.",
      durationMs: Math.max(0, end - start),
    };
  }

  if (!Number.isFinite(length) || length < 1 || length > 512) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      values: [],
      output: "",
      error: "Length must be between 1 and 512.",
      durationMs: Math.max(0, end - start),
    };
  }

  try {
    const values: string[] = [];
    if (options.format === "charset") {
      const charset = buildCharacterSet(options);
      if (charset.length < 2) {
        const end = typeof performance !== "undefined" ? performance.now() : Date.now();
        return {
          ok: false,
          values: [],
          output: "",
          error: "Select at least 2 distinct characters in the character set.",
          durationMs: Math.max(0, end - start),
        };
      }
      for (let i = 0; i < count; i++) {
        let str = "";
        for (let j = 0; j < length; j++) {
          str += charset[cryptoRandomIndex(charset.length)];
        }
        values.push(str);
      }
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: true,
        values,
        output: values.join("\n"),
        effectiveCharsetLength: charset.length,
        durationMs: Math.max(0, end - start),
      };
    }

    for (let i = 0; i < count; i++) {
      const bytes = getCryptoBytes(length);
      values.push(encodeBytes(bytes, options.format));
    }

    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      values,
      output: values.join("\n"),
      durationMs: Math.max(0, end - start),
    };
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      values: [],
      output: "",
      error: err instanceof Error ? err.message : "Failed to generate random output.",
      durationMs: Math.max(0, end - start),
    };
  }
}
