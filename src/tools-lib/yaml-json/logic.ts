import YAML, { LineCounter, YAMLParseError } from "yaml";

export type YamlJsonMode = "yaml-to-json" | "json-to-yaml";

export interface YamlJsonOptions {
  mode: YamlJsonMode;
  indent: 2 | 4;
  sortKeys: boolean;
}

export interface YamlJsonResult {
  ok: boolean;
  output: string;
  documentCount: number;
  hasCommentsOrAnchorsWarning: boolean;
  error?: {
    message: string;
    line?: number;
    column?: number;
  };
  durationMs: number;
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    const rec = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(rec).sort((a, b) => a.localeCompare(b))) {
      out[k] = sortKeysDeep(rec[k]);
    }
    return out;
  }
  return value;
}

export function convertYamlJson(
  input: string,
  options: YamlJsonOptions
): YamlJsonResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();

  if (!input.trim()) {
    return {
      ok: true,
      output: "",
      documentCount: 0,
      hasCommentsOrAnchorsWarning: false,
      durationMs: 0,
    };
  }

  if (options.mode === "yaml-to-json") {
    const lineCounter = new LineCounter();
    try {
      const docs = YAML.parseAllDocuments(input, { lineCounter, merge: true });
      for (const doc of docs) {
        if (doc.errors.length > 0) {
          const firstErr = doc.errors[0];
          const pos = firstErr.pos?.[0];
          const lc = pos !== undefined ? lineCounter.linePos(pos) : undefined;
          const end = typeof performance !== "undefined" ? performance.now() : Date.now();
          return {
            ok: false,
            output: "",
            documentCount: docs.length,
            hasCommentsOrAnchorsWarning: false,
            error: {
              message: firstErr.message,
              line: lc?.line,
              column: lc?.col,
            },
            durationMs: Math.max(0, end - start),
          };
        }
      }

      const values = docs.map((d) => d.toJS());
      const payload = values.length <= 1 ? (values[0] ?? null) : values;
      const finalVal = options.sortKeys ? sortKeysDeep(payload) : payload;
      const output = JSON.stringify(finalVal, null, options.indent);

      const hasCommentsOrAnchorsWarning =
        /(^|\s)#/.test(input) || /(^|\s)[&*][A-Za-z0-9_-]+/.test(input);

      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: true,
        output,
        documentCount: docs.length,
        hasCommentsOrAnchorsWarning,
        durationMs: Math.max(0, end - start),
      };
    } catch (err) {
      let line: number | undefined;
      let column: number | undefined;
      if (err instanceof YAMLParseError && err.linePos?.[0]) {
        line = err.linePos[0].line;
        column = err.linePos[0].col;
      }
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: false,
        output: "",
        documentCount: 0,
        hasCommentsOrAnchorsWarning: false,
        error: {
          message: err instanceof Error ? err.message : "Invalid YAML input.",
          line,
          column,
        },
        durationMs: Math.max(0, end - start),
      };
    }
  } else {
    try {
      const raw = JSON.parse(input) as unknown;
      const normalized = options.sortKeys ? sortKeysDeep(raw) : raw;
      const output = YAML.stringify(normalized, { indent: options.indent }).trimEnd();
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: true,
        output,
        documentCount: 1,
        hasCommentsOrAnchorsWarning: false,
        durationMs: Math.max(0, end - start),
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid JSON input.";
      const lcMatch = msg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: false,
        output: "",
        documentCount: 0,
        hasCommentsOrAnchorsWarning: false,
        error: {
          message: msg,
          line: lcMatch ? Number(lcMatch[1]) : undefined,
          column: lcMatch ? Number(lcMatch[2]) : undefined,
        },
        durationMs: Math.max(0, end - start),
      };
    }
  }
}
