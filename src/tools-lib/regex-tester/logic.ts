export type RegexFlag = "g" | "i" | "m" | "s" | "u" | "d";

export const REGEX_FLAGS: { flag: RegexFlag; label: string; description: string }[] = [
  { flag: "g", label: "g", description: "Global (find all matches)" },
  { flag: "i", label: "i", description: "Case-insensitive" },
  { flag: "m", label: "m", description: "Multiline (^ and $ match line boundaries)" },
  { flag: "s", label: "s", description: "DotAll (. matches newlines)" },
  { flag: "u", label: "u", description: "Unicode mode" },
  { flag: "d", label: "d", description: "Has indices (match start/end indices)" },
];

export interface RegexMatchItem {
  index: number;
  endIndex: number;
  match: string;
  groups: string[];
  namedGroups: Record<string, string>;
}

export interface RegexEvalResult {
  ok: boolean;
  matches: RegexMatchItem[];
  replaced: string;
  output: string;
  timedOut?: boolean;
  error?: string;
  durationMs: number;
}

export interface CommonRegexPattern {
  id: string;
  name: string;
  pattern: string;
  flags: string;
  sample: string;
  limitNote: string;
}

export const COMMON_REGEX_PATTERNS: CommonRegexPattern[] = [
  {
    id: "email",
    name: "Email (Practical)",
    pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
    flags: "g",
    sample: "Contact support@boseui.site or rishabh+dev@example.co.uk; invalid: @bad, user@localhost.",
    limitNote:
      "Matches common ASCII emails. Does not cover quoted local-parts, IDN punycode edge cases, or full RFC 5322 syntax; always send a verification link for real signups.",
  },
  {
    id: "url",
    name: "HTTP(S) URL",
    pattern: "https?:\\/\\/[\\w.-]+(?::\\d+)?(?:\\/[\\w./?%&=#~+-]*)?",
    flags: "gi",
    sample: "Docs at https://boseui.site/tools?q=regex#top and http://localhost:3000/api.",
    limitNote:
      "Covers common ASCII HTTP/HTTPS URLs. Does not parse balanced parentheses (e.g. Wikipedia links) or internationalized domains; use new URL() for strict validation.",
  },
  {
    id: "date",
    name: "ISO Date (YYYY-MM-DD)",
    pattern: "(?<year>\\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\\d|3[01])",
    flags: "g",
    sample: "Release dates: 2026-12-12, 2026-02-30 (invalid calendar day), 2025-01-01.",
    limitNote:
      "Checks format and 01–12 / 01–31 bounds, but does not verify month lengths or leap years (e.g. 2026-02-30 still matches). Validate with Date parsing afterward.",
  },
  {
    id: "ipv4",
    name: "IPv4 Address",
    pattern:
      "\\b(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\b",
    flags: "g",
    sample: "Allowed: 127.0.0.1, 192.168.1.254. Out of range: 256.0.0.1, 10.0.0.999.",
    limitNote:
      "Matches dotted-quad IPv4 octets 0–255. Does not match IPv6, CIDR masks (/24), or ports.",
  },
  {
    id: "hex-color",
    name: "Hex Color",
    pattern: "#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\\b",
    flags: "g",
    sample: "Palette: #fff, #0a0a0a, #3b82f680. Invalid: #12345, #gggggg.",
    limitNote:
      "Matches 3, 4, 6, and 8-digit CSS hex colors. Does not cover rgb(), hsl(), or oklch() color functions.",
  },
];

export interface RegexTokenNote {
  token: string;
  meaning: string;
}

const TOKEN_CATALOG: { test: RegExp; token: string; meaning: string }[] = [
  { test: /\(\?<[^>]+>/, token: "(?<name>...)", meaning: "Named capture group" },
  { test: /\(\?:/, token: "(?:...)", meaning: "Non-capturing group" },
  { test: /\(\?=/, token: "(?=...)", meaning: "Positive lookahead" },
  { test: /\(\?!/, token: "(?!...)", meaning: "Negative lookahead" },
  { test: /\(\?<=/, token: "(?<=...)", meaning: "Positive lookbehind" },
  { test: /\\d/, token: "\\d", meaning: "Any ASCII digit (0–9)" },
  { test: /\\w/, token: "\\w", meaning: "Word character (A–Z, a–z, 0–9, _)" },
  { test: /\\s/, token: "\\s", meaning: "Whitespace character (space, tab, newline)" },
  { test: /\\b/, token: "\\b", meaning: "Word boundary" },
  { test: /\^/, token: "^", meaning: "Start of string (or line with m flag)" },
  { test: /\$/, token: "$", meaning: "End of string (or line with m flag)" },
  { test: /\[\^/, token: "[^...]", meaning: "Negated character class" },
  { test: /\[/, token: "[...]", meaning: "Character class (matches any listed character)" },
  { test: /\+\?|\*\?/, token: "+? / *?", meaning: "Lazy (non-greedy) quantifier" },
  { test: /\+/, token: "+", meaning: "1 or more repetitions" },
  { test: /\*/, token: "*", meaning: "0 or more repetitions" },
  { test: /\?/, token: "?", meaning: "0 or 1 repetition (optional)" },
  { test: /\{\d+,?\d*\}/, token: "{m,n}", meaning: "Quantifier range from m to n" },
  { test: /\|/, token: "|", meaning: "Alternation (logical OR)" },
  { test: /\./, token: ".", meaning: "Any character except newline (unless s flag)" },
];

export function explainRegexTokens(pattern: string): RegexTokenNote[] {
  if (!pattern) return [];
  return TOKEN_CATALOG.filter((entry) => entry.test.test(pattern)).map(
    ({ token, meaning }) => ({ token, meaning })
  );
}

export function sanitizeFlags(flags: string): string {
  const allowed: RegexFlag[] = ["g", "i", "m", "s", "u", "d"];
  const set = new Set<string>();
  for (const ch of flags) {
    if (allowed.includes(ch as RegexFlag)) set.add(ch);
  }
  return allowed.filter((f) => set.has(f)).join("");
}

export function evaluateRegexSync(params: {
  pattern: string;
  flags: string;
  testString: string;
  replacement?: string;
  maxMatches?: number;
}): RegexEvalResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const maxMatches = params.maxMatches ?? 2000;

  if (!params.pattern) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      matches: [],
      replaced: params.testString,
      output: "",
      durationMs: Math.max(0, end - start),
    };
  }

  const cleanFlags = sanitizeFlags(params.flags);

  try {
    const regex = new RegExp(params.pattern, cleanFlags);
    const matches: RegexMatchItem[] = [];

    if (cleanFlags.includes("g")) {
      let m: RegExpExecArray | null;
      while ((m = regex.exec(params.testString)) !== null) {
        matches.push({
          index: m.index,
          endIndex: m.index + m[0].length,
          match: m[0],
          groups: m.slice(1).map((g) => (g === undefined ? "" : g)),
          namedGroups: m.groups ? { ...m.groups } : {},
        });
        if (matches.length >= maxMatches) break;
        if (m[0].length === 0) {
          regex.lastIndex += 1;
        }
      }
    } else {
      const m = regex.exec(params.testString);
      if (m) {
        matches.push({
          index: m.index,
          endIndex: m.index + m[0].length,
          match: m[0],
          groups: m.slice(1).map((g) => (g === undefined ? "" : g)),
          namedGroups: m.groups ? { ...m.groups } : {},
        });
      }
    }

    const replaced =
      params.replacement !== undefined
        ? params.testString.replace(
            new RegExp(params.pattern, cleanFlags),
            params.replacement
          )
        : params.testString;

    const outputLines = matches.map(
      (m, i) => `[${i + 1}] @${m.index}..${m.endIndex}: ${JSON.stringify(m.match)}`
    );

    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      matches,
      replaced,
      output: outputLines.join("\n"),
      durationMs: Math.max(0, end - start),
    };
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      matches: [],
      replaced: params.testString,
      output: "",
      error: err instanceof Error ? err.message : "Invalid regular expression.",
      durationMs: Math.max(0, end - start),
    };
  }
}

export const REGEX_WORKER_SOURCE = `
self.onmessage = function(e) {
  const { id, pattern, flags, testString, replacement, maxMatches } = e.data;
  const start = performance.now();
  if (!pattern) {
    self.postMessage({ id, result: { ok: true, matches: [], replaced: testString, output: "", durationMs: 0 } });
    return;
  }
  try {
    const regex = new RegExp(pattern, flags);
    const matches = [];
    const limit = maxMatches || 2000;
    if (flags.includes("g")) {
      let m;
      while ((m = regex.exec(testString)) !== null) {
        matches.push({
          index: m.index,
          endIndex: m.index + m[0].length,
          match: m[0],
          groups: m.slice(1).map((g) => (g === undefined ? "" : g)),
          namedGroups: m.groups ? Object.assign({}, m.groups) : {}
        });
        if (matches.length >= limit) break;
        if (m[0].length === 0) regex.lastIndex += 1;
      }
    } else {
      const m = regex.exec(testString);
      if (m) {
        matches.push({
          index: m.index,
          endIndex: m.index + m[0].length,
          match: m[0],
          groups: m.slice(1).map((g) => (g === undefined ? "" : g)),
          namedGroups: m.groups ? Object.assign({}, m.groups) : {}
        });
      }
    }
    const replaced = replacement !== undefined ? testString.replace(new RegExp(pattern, flags), replacement) : testString;
    const output = matches.map((m, i) => "[" + (i + 1) + "] @" + m.index + ".." + m.endIndex + ": " + JSON.stringify(m.match)).join("\\n");
    self.postMessage({
      id,
      result: {
        ok: true,
        matches,
        replaced,
        output,
        durationMs: Math.max(0, performance.now() - start)
      }
    });
  } catch (err) {
    self.postMessage({
      id,
      result: {
        ok: false,
        matches: [],
        replaced: testString,
        output: "",
        error: err && err.message ? String(err.message) : "Invalid regular expression.",
        durationMs: Math.max(0, performance.now() - start)
      }
    });
  }
};
`;
