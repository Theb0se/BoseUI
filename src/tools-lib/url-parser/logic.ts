export interface ParsedUrlResult {
  ok: boolean;
  isRelativeWarning?: boolean;
  protocol: string;
  username: string;
  passwordPresent: boolean;
  host: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  origin: string;
  queryParams: Array<{ key: string; value: string }>;
  error?: string;
}

export interface QueryBuilderRow {
  id: string;
  key: string;
  value: string;
}

export interface UtmFields {
  source: string;
  medium: string;
  campaign: string;
  term: string;
  content: string;
}

export function parseUrlDetails(raw: string): ParsedUrlResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: true,
      protocol: "",
      username: "",
      passwordPresent: false,
      host: "",
      hostname: "",
      port: "",
      pathname: "",
      search: "",
      hash: "",
      origin: "",
      queryParams: [],
    };
  }

  const isRelative =
    trimmed.startsWith("/") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("../") ||
    (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !trimmed.startsWith("//"));

  try {
    const parsed = isRelative
      ? new URL(trimmed, "https://example.invalid")
      : trimmed.startsWith("//")
        ? new URL(`https:${trimmed}`)
        : new URL(trimmed);

    const queryParams: Array<{ key: string; value: string }> = [];
    parsed.searchParams.forEach((value, key) => {
      queryParams.push({ key, value });
    });

    return {
      ok: true,
      isRelativeWarning: isRelative,
      protocol: isRelative ? "(relative — no scheme)" : parsed.protocol,
      username: parsed.username,
      passwordPresent: parsed.password.length > 0,
      host: isRelative ? "(relative)" : parsed.host,
      hostname: isRelative ? "(relative)" : parsed.hostname,
      port: parsed.port || "(default)",
      pathname: parsed.pathname,
      search: parsed.search,
      hash: parsed.hash,
      origin: isRelative ? "(relative)" : parsed.origin,
      queryParams,
    };
  } catch {
    return {
      ok: false,
      protocol: "",
      username: "",
      passwordPresent: false,
      host: "",
      hostname: "",
      port: "",
      pathname: "",
      search: "",
      hash: "",
      origin: "",
      queryParams: [],
      error: "Invalid URL syntax. Include a scheme like https:// or a valid relative path.",
    };
  }
}

export function buildQueryString(params: {
  baseUrl: string;
  rows: Array<{ key: string; value: string }>;
  utm: UtmFields;
  normalizeUtmLowercase: boolean;
}): {
  queryString: string;
  fullUrl: string;
  isRelativeWarning: boolean;
  error?: string;
} {
  const searchParams = new URLSearchParams();

  for (const row of params.rows) {
    const k = row.key.trim();
    if (!k) continue;
    searchParams.append(k, row.value);
  }

  const utmEntries: Array<[string, string]> = [
    ["utm_source", params.utm.source],
    ["utm_medium", params.utm.medium],
    ["utm_campaign", params.utm.campaign],
    ["utm_term", params.utm.term],
    ["utm_content", params.utm.content],
  ];

  for (const [k, rawVal] of utmEntries) {
    const val = rawVal.trim();
    if (!val) continue;
    searchParams.set(
      k,
      params.normalizeUtmLowercase ? val.toLowerCase().replace(/\s+/g, "-") : val
    );
  }

  const qs = searchParams.toString();
  const base = params.baseUrl.trim();
  if (!base) {
    return {
      queryString: qs ? `?${qs}` : "",
      fullUrl: qs ? `?${qs}` : "",
      isRelativeWarning: false,
    };
  }

  const isRelative =
    base.startsWith("/") || !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(base);
  try {
    const url = isRelative
      ? new URL(base, "https://example.invalid")
      : new URL(base);
    url.search = qs;
    const fullUrl = isRelative
      ? `${url.pathname}${url.search}${url.hash}`
      : url.toString();
    return {
      queryString: qs ? `?${qs}` : "",
      fullUrl,
      isRelativeWarning: isRelative,
    };
  } catch {
    return {
      queryString: qs ? `?${qs}` : "",
      fullUrl: "",
      isRelativeWarning: false,
      error: "Base URL is invalid.",
    };
  }
}
