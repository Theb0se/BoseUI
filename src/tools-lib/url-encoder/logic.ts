export type UrlActionMode = "encode" | "decode";
export type UrlScopeMode = "component" | "full";

export interface UrlOptions {
  mode: UrlActionMode;
  scope: UrlScopeMode;
  plusAsSpace: boolean;
}

export interface ParsedQueryParam {
  key: string;
  value: string;
}

export interface UrlProcessResult {
  ok: boolean;
  output: string;
  queryParams: ParsedQueryParam[];
  error?: string;
  durationMs: number;
}

export function parseQueryParameters(raw: string): ParsedQueryParam[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  let queryPart = "";
  const qMarkIdx = trimmed.indexOf("?");
  if (qMarkIdx !== -1) {
    const hashIdx = trimmed.indexOf("#", qMarkIdx);
    queryPart =
      hashIdx !== -1
        ? trimmed.slice(qMarkIdx + 1, hashIdx)
        : trimmed.slice(qMarkIdx + 1);
  } else if (trimmed.includes("=")) {
    const hashIdx = trimmed.indexOf("#");
    queryPart = hashIdx !== -1 ? trimmed.slice(0, hashIdx) : trimmed;
  } else {
    return [];
  }

  if (!queryPart) return [];

  try {
    const params = new URLSearchParams(queryPart);
    const list: ParsedQueryParam[] = [];
    params.forEach((value, key) => {
      list.push({ key, value });
    });
    return list;
  } catch {
    return [];
  }
}

export function processUrl(input: string, options: UrlOptions): UrlProcessResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!input) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      output: "",
      queryParams: [],
      durationMs: Math.max(0, end - start),
    };
  }

  try {
    let output = "";
    if (options.mode === "encode") {
      output =
        options.scope === "component"
          ? encodeURIComponent(input)
          : encodeURI(input);
    } else {
      const target =
        options.plusAsSpace && options.scope === "component"
          ? input.replace(/\+/g, " ")
          : input;
      output =
        options.scope === "component"
          ? decodeURIComponent(target)
          : decodeURI(target);
    }

    // Parse query params from whichever representation is decoded/valid
    const candidateForQuery = options.mode === "decode" ? output : input;
    const queryParams = parseQueryParameters(candidateForQuery);

    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      output,
      queryParams,
      durationMs: Math.max(0, end - start),
    };
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      output: "",
      queryParams: [],
      error:
        err instanceof URIError
          ? "Malformed percent-encoded sequence (e.g., incomplete %XX bytes)."
          : err instanceof Error
            ? err.message
            : "Failed to process URL.",
      durationMs: Math.max(0, end - start),
    };
  }
}
