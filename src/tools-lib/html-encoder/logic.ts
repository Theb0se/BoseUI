export type HtmlMode = "encode" | "decode";
export type HtmlEncodeScope = "required" | "non-ascii";
export type HtmlEntityFormat = "named" | "decimal" | "hex";

export interface HtmlEncodeOptions {
  mode: HtmlMode;
  scope: HtmlEncodeScope;
  entityFormat: HtmlEntityFormat;
}

export interface HtmlProcessResult {
  ok: boolean;
  output: string;
  entitiesProcessed: number;
  error?: string;
  durationMs: number;
}

const REQUIRED_NAMED: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00A0",
  copy: "\u00A9",
  reg: "\u00AE",
  trade: "\u2122",
  mdash: "\u2014",
  ndash: "\u2013",
  hellip: "\u2026",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201C",
  rdquo: "\u201D",
  laquo: "\u00AB",
  raquo: "\u00BB",
  bull: "\u2022",
  middot: "\u00B7",
  deg: "\u00B0",
  plusmn: "\u00B1",
  times: "\u00D7",
  divide: "\u00F7",
  euro: "\u20AC",
  pound: "\u00A3",
  yen: "\u00A5",
  cent: "\u00A2",
  sect: "\u00A7",
  para: "\u00B6",
  larr: "\u2190",
  uarr: "\u2191",
  rarr: "\u2192",
  darr: "\u2193",
  harr: "\u2194",
  check: "\u2713",
  cross: "\u2717",
};

const CHAR_TO_NAMED: Record<string, string> = Object.fromEntries(
  Object.entries(NAMED_ENTITIES).map(([name, ch]) => [ch, `&${name};`])
);

const LEGACY_NO_SEMI_NAMED = new Set(["amp", "lt", "gt", "quot", "nbsp", "copy", "reg"]);

function formatCodePoint(cp: number, ch: string, format: HtmlEntityFormat): string {
  if (format === "named") {
    if (ch in REQUIRED_NAMED) return REQUIRED_NAMED[ch];
    if (ch in CHAR_TO_NAMED) return CHAR_TO_NAMED[ch];
    return `&#${cp};`;
  }
  if (format === "hex") {
    return `&#x${cp.toString(16).toUpperCase()};`;
  }
  return `&#${cp};`;
}

function decodeNumericCodePoint(cp: number): string {
  if (!Number.isFinite(cp) || cp <= 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) {
    return "\uFFFD";
  }
  return String.fromCodePoint(cp);
}

export function processHtmlEntities(
  input: string,
  options: HtmlEncodeOptions
): HtmlProcessResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!input) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      output: "",
      entitiesProcessed: 0,
      durationMs: Math.max(0, end - start),
    };
  }

  let count = 0;
  let output = "";

  if (options.mode === "encode") {
    for (const ch of input) {
      const cp = ch.codePointAt(0)!;
      const isRequired = ch in REQUIRED_NAMED;
      const isNonAscii = cp > 0x7e;
      if (isRequired || (options.scope === "non-ascii" && isNonAscii)) {
        count += 1;
        output += formatCodePoint(cp, ch, options.entityFormat);
      } else {
        output += ch;
      }
    }
  } else {
    // Single-pass HTML entity decoder handling named, decimal, hex, and legacy semicolon-less references
    output = input.replace(
      /&(?:#x([0-9a-fA-F]+)(;?)|#(\d+)(;?)|([a-zA-Z][a-zA-Z0-9]*)(;?))/g,
      (full, hexDigits: string | undefined, hexSemi: string | undefined, decDigits: string | undefined, decSemi: string | undefined, named: string | undefined, namedSemi: string | undefined) => {
        if (hexDigits !== undefined) {
          if (!hexSemi && hexDigits.length > 6) return full;
          count += 1;
          return decodeNumericCodePoint(Number.parseInt(hexDigits, 16));
        }
        if (decDigits !== undefined) {
          if (!decSemi && decDigits.length > 7) return full;
          count += 1;
          return decodeNumericCodePoint(Number.parseInt(decDigits, 10));
        }
        if (named !== undefined) {
          const lower = named.toLowerCase();
          if (namedSemi === ";") {
            if (named in NAMED_ENTITIES) {
              count += 1;
              return NAMED_ENTITIES[named];
            }
            if (lower in NAMED_ENTITIES) {
              count += 1;
              return NAMED_ENTITIES[lower];
            }
            return full;
          }
          // Missing semicolon: only decode well-known HTML5 legacy named references
          if (LEGACY_NO_SEMI_NAMED.has(lower)) {
            count += 1;
            return NAMED_ENTITIES[lower];
          }
          return full;
        }
        return full;
      }
    );
  }

  const end = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    ok: true,
    output,
    entitiesProcessed: count,
    durationMs: Math.max(0, end - start),
  };
}
