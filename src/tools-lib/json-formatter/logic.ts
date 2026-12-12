export type JsonMode = "format" | "minify" | "validate";
export type JsonIndent = "2" | "4" | "tab";

export interface JsonProcessOptions {
  mode: JsonMode;
  indent: JsonIndent;
  sortKeys: boolean;
}

export interface JsonErrorInfo {
  message: string;
  line: number;
  column: number;
  position?: number;
}

export interface JsonProcessResult {
  ok: boolean;
  output: string;
  parsed?: unknown;
  error?: JsonErrorInfo;
  inputBytes: number;
  outputBytes: number;
  bytesSaved: number;
  percentSaved: number;
  durationMs: number;
}

function utf8Bytes(str: string): number {
  return new TextEncoder().encode(str).length;
}

export function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeys);
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    const keys = Object.keys(record).sort((a, b) => a.localeCompare(b));
    for (const key of keys) {
      sorted[key] = sortJsonKeys(record[key]);
    }
    return sorted;
  }
  return value;
}

function offsetToLineColumn(text: string, offset: number): { line: number; column: number } {
  const clamped = Math.max(0, Math.min(offset, text.length));
  let line = 1;
  let column = 1;
  for (let i = 0; i < clamped; i++) {
    if (text.charCodeAt(i) === 10) {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { line, column };
}

/**
 * Finds approximate line/column when V8/SpiderMonkey/JSC reports position or line/col,
 * falling back to a structural scan for common syntax mistakes (trailing commas, bad tokens).
 */
export function extractJsonErrorLocation(input: string, err: unknown): JsonErrorInfo {
  const rawMessage = err instanceof Error ? err.message : "Invalid JSON";

  // V8 format: "... at position 42 (line 3 column 5)" or "... at position 42"
  const lineColMatch = rawMessage.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  const posMatch = rawMessage.match(/position\s+(\d+)/i);

  if (lineColMatch) {
    return {
      message: rawMessage,
      line: Number(lineColMatch[1]),
      column: Number(lineColMatch[2]),
      position: posMatch ? Number(posMatch[1]) : undefined,
    };
  }

  if (posMatch) {
    const pos = Number(posMatch[1]);
    const lc = offsetToLineColumn(input, pos);
    return {
      message: rawMessage,
      line: lc.line,
      column: lc.column,
      position: pos,
    };
  }

  // Fallback scanner for trailing commas or unexpected EOF
  const trimmedEnd = input.trimEnd();
  if (trimmedEnd.length > 0) {
    const trailingCommaMatch = input.match(/,(\s*[}\]])/);
    if (trailingCommaMatch && trailingCommaMatch.index !== undefined) {
      const lc = offsetToLineColumn(input, trailingCommaMatch.index);
      return {
        message: rawMessage,
        line: lc.line,
        column: lc.column,
        position: trailingCommaMatch.index,
      };
    }
  }

  const endLc = offsetToLineColumn(input, input.length);
  return {
    message: rawMessage,
    line: endLc.line,
    column: endLc.column,
  };
}

export function processJson(
  input: string,
  options: JsonProcessOptions
): JsonProcessResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const inputBytes = utf8Bytes(input);

  if (!input.trim()) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      output: "",
      inputBytes,
      outputBytes: 0,
      bytesSaved: 0,
      percentSaved: 0,
      durationMs: Math.max(0, end - start),
    };
  }

  try {
    const rawParsed = JSON.parse(input) as unknown;
    const value = options.sortKeys ? sortJsonKeys(rawParsed) : rawParsed;

    let output = "";
    if (options.mode === "minify") {
      output = JSON.stringify(value);
    } else if (options.mode === "validate") {
      const indentVal =
        options.indent === "tab" ? "\t" : options.indent === "4" ? 4 : 2;
      output = JSON.stringify(value, null, indentVal);
    } else {
      const indentVal =
        options.indent === "tab" ? "\t" : options.indent === "4" ? 4 : 2;
      output = JSON.stringify(value, null, indentVal);
    }

    const outputBytes = utf8Bytes(output);
    const bytesSaved = options.mode === "minify" ? inputBytes - outputBytes : 0;
    const percentSaved =
      options.mode === "minify" && inputBytes > 0
        ? Math.round((bytesSaved / inputBytes) * 1000) / 10
        : 0;

    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      output,
      parsed: value,
      inputBytes,
      outputBytes,
      bytesSaved,
      percentSaved,
      durationMs: Math.max(0, end - start),
    };
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      output: "",
      error: extractJsonErrorLocation(input, err),
      inputBytes,
      outputBytes: 0,
      bytesSaved: 0,
      percentSaved: 0,
      durationMs: Math.max(0, end - start),
    };
  }
}
