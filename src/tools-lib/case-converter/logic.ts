export type CaseFormat =
  | "camelCase"
  | "PascalCase"
  | "snake_case"
  | "kebab-case"
  | "CONSTANT_CASE"
  | "Title Case"
  | "Sentence case"
  | "dot.case"
  | "slug";

export const CASE_FORMATS: CaseFormat[] = [
  "camelCase",
  "PascalCase",
  "snake_case",
  "kebab-case",
  "CONSTANT_CASE",
  "Title Case",
  "Sentence case",
  "dot.case",
  "slug",
];

const MINOR_TITLE_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "in",
  "nor",
  "of",
  "on",
  "or",
  "the",
  "to",
  "up",
  "via",
]);

/**
 * Splits arbitrary text into clean word tokens while preserving Unicode letters,
 * numbers, and acronym boundaries (e.g., XMLParser -> XML, Parser; getHTTPResponse -> get, HTTP, Response).
 */
export function tokenizeWords(input: string): string[] {
  if (!input.trim()) return [];

  // Insert spaces at camelCase and acronym boundaries using Unicode property escapes
  const separated = input
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2")
    .replace(/['’]/g, "");

  const matches = separated.match(/[\p{L}\p{N}]+/gu);
  return matches ?? [];
}

export function transliterateToAscii(text: string): string {
  const customMap: Record<string, string> = {
    ß: "ss",
    æ: "ae",
    Æ: "AE",
    ø: "o",
    Ø: "O",
    œ: "oe",
    Œ: "OE",
    đ: "d",
    Đ: "D",
    ł: "l",
    Ł: "L",
  };
  let out = "";
  for (const ch of text) {
    out += customMap[ch] ?? ch;
  }
  return out.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function capitalizeWord(word: string): string {
  const lower = word.toLocaleLowerCase();
  return lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
}

export function convertLineToCase(line: string, format: CaseFormat): string {
  if (!line.trim()) return "";

  if (format === "slug") {
    const ascii = transliterateToAscii(line);
    const words = tokenizeWords(ascii);
    return words.map((w) => w.toLowerCase()).join("-");
  }

  const words = tokenizeWords(line);
  if (words.length === 0) return "";

  switch (format) {
    case "camelCase":
      return words
        .map((w, idx) =>
          idx === 0 ? w.toLocaleLowerCase() : capitalizeWord(w)
        )
        .join("");
    case "PascalCase":
      return words.map(capitalizeWord).join("");
    case "snake_case":
      return words.map((w) => w.toLocaleLowerCase()).join("_");
    case "kebab-case":
      return words.map((w) => w.toLocaleLowerCase()).join("-");
    case "CONSTANT_CASE":
      return words.map((w) => w.toLocaleUpperCase()).join("_");
    case "dot.case":
      return words.map((w) => w.toLocaleLowerCase()).join(".");
    case "Title Case":
      return words
        .map((w, idx) => {
          const lower = w.toLocaleLowerCase();
          if (idx > 0 && idx < words.length - 1 && MINOR_TITLE_WORDS.has(lower)) {
            return lower;
          }
          return capitalizeWord(w);
        })
        .join(" ");
    case "Sentence case":
      return words
        .map((w, idx) =>
          idx === 0 ? capitalizeWord(w) : w.toLocaleLowerCase()
        )
        .join(" ");
  }
}

export interface CaseConvertResult {
  ok: boolean;
  output: string;
  allFormats: Record<CaseFormat, string>;
  durationMs: number;
}

export function convertCaseText(
  input: string,
  activeFormat: CaseFormat
): CaseConvertResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const lines = input.split(/\r\n|\r|\n/);

  const allFormats = {} as Record<CaseFormat, string>;
  for (const fmt of CASE_FORMATS) {
    if (!input.trim()) {
      allFormats[fmt] = "";
    } else {
      allFormats[fmt] = lines
        .map((line) => (line.trim() ? convertLineToCase(line, fmt) : ""))
        .join("\n");
    }
  }

  const end = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    ok: true,
    output: allFormats[activeFormat],
    allFormats,
    durationMs: Math.max(0, end - start),
  };
}
