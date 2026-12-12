export interface JwtClaimTime {
  claim: "exp" | "iat" | "nbf";
  label: string;
  epochSeconds: number;
  isoUtc: string;
  relative: string;
  isExpired?: boolean;
  isNotYetValid?: boolean;
}

export interface JwtDecodeResult {
  ok: boolean;
  header?: Record<string, unknown>;
  payload?: Record<string, unknown>;
  headerJson: string;
  payloadJson: string;
  signaturePart: string;
  signingInput: string;
  alg?: string;
  claimTimes: JwtClaimTime[];
  output: string;
  error?: string;
  durationMs: number;
}

export type JwtVerifyStatus =
  | "idle"
  | "verified"
  | "invalid"
  | "unsupported-alg";

export function base64UrlToBytes(segment: string): Uint8Array {
  const clean = segment.trim();
  if (!/^[A-Za-z0-9_-]*$/.test(clean)) {
    throw new Error("Segment contains invalid Base64URL characters.");
  }
  const base64 = clean.replace(/-/g, "+").replace(/_/g, "/");
  if (base64.length % 4 === 1) {
    throw new Error("Invalid Base64URL segment length.");
  }
  const padded =
    base64.length % 4 === 0 ? base64 : base64 + "=".repeat(4 - (base64.length % 4));
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function formatRelativeSeconds(targetMs: number, nowMs: number): string {
  const diffSec = Math.round((targetMs - nowMs) / 1000);
  const absSec = Math.abs(diffSec);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (absSec < 60) return rtf.format(diffSec, "second");
  const diffMin = Math.round(diffSec / 60);
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, "minute");
  const diffHour = Math.round(diffMin / 60);
  if (Math.abs(diffHour) < 24) return rtf.format(diffHour, "hour");
  const diffDay = Math.round(diffHour / 24);
  if (Math.abs(diffDay) < 30) return rtf.format(diffDay, "day");
  const diffMonth = Math.round(diffDay / 30);
  if (Math.abs(diffMonth) < 12) return rtf.format(diffMonth, "month");
  return rtf.format(Math.round(diffDay / 365), "year");
}

export function decodeJwt(token: string, nowMs = Date.now()): JwtDecodeResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const trimmed = token.trim().replace(/^Bearer\s+/i, "");

  if (!trimmed) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      headerJson: "",
      payloadJson: "",
      signaturePart: "",
      signingInput: "",
      claimTimes: [],
      output: "",
      durationMs: Math.max(0, end - start),
    };
  }

  const parts = trimmed.split(".");
  if (parts.length !== 3) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      headerJson: "",
      payloadJson: "",
      signaturePart: "",
      signingInput: "",
      claimTimes: [],
      output: "",
      error: `JWT must have 3 dot-separated parts (header.payload.signature); found ${parts.length}.`,
      durationMs: Math.max(0, end - start),
    };
  }

  const [rawHeader, rawPayload, rawSignature] = parts;

  try {
    const headerStr = new TextDecoder("utf-8", { fatal: true }).decode(
      base64UrlToBytes(rawHeader)
    );
    const header = JSON.parse(headerStr) as Record<string, unknown>;
    if (!header || typeof header !== "object" || Array.isArray(header)) {
      throw new Error("JWT header must decode to a JSON object.");
    }

    const payloadStr = new TextDecoder("utf-8", { fatal: true }).decode(
      base64UrlToBytes(rawPayload)
    );
    const payload = JSON.parse(payloadStr) as Record<string, unknown>;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("JWT payload must decode to a JSON object.");
    }

    const claimDefs: { claim: "exp" | "iat" | "nbf"; label: string }[] = [
      { claim: "iat", label: "Issued At (iat)" },
      { claim: "nbf", label: "Not Before (nbf)" },
      { claim: "exp", label: "Expires At (exp)" },
    ];

    const claimTimes: JwtClaimTime[] = [];
    for (const def of claimDefs) {
      const val = payload[def.claim];
      if (typeof val === "number" && Number.isFinite(val)) {
        const ms = val * 1000;
        const d = new Date(ms);
        if (!Number.isNaN(d.getTime())) {
          claimTimes.push({
            claim: def.claim,
            label: def.label,
            epochSeconds: val,
            isoUtc: d.toISOString(),
            relative: formatRelativeSeconds(ms, nowMs),
            isExpired: def.claim === "exp" ? ms <= nowMs : undefined,
            isNotYetValid: def.claim === "nbf" ? ms > nowMs : undefined,
          });
        }
      }
    }

    const headerJson = JSON.stringify(header, null, 2);
    const payloadJson = JSON.stringify(payload, null, 2);
    const output = `// Header\n${headerJson}\n\n// Payload\n${payloadJson}`;

    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      header,
      payload,
      headerJson,
      payloadJson,
      signaturePart: rawSignature,
      signingInput: `${rawHeader}.${rawPayload}`,
      alg: typeof header.alg === "string" ? header.alg : undefined,
      claimTimes,
      output,
      durationMs: Math.max(0, end - start),
    };
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      headerJson: "",
      payloadJson: "",
      signaturePart: rawSignature,
      signingInput: `${rawHeader}.${rawPayload}`,
      claimTimes: [],
      output: "",
      error: err instanceof Error ? err.message : "Failed to decode JWT.",
      durationMs: Math.max(0, end - start),
    };
  }
}

const HMAC_HASH_MAP: Record<string, "SHA-256" | "SHA-384" | "SHA-512"> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

export async function verifyJwtHmacSignature(params: {
  alg?: string;
  signingInput: string;
  signaturePart: string;
  secret: string;
}): Promise<{ status: JwtVerifyStatus; message: string }> {
  if (!params.secret) {
    return { status: "idle", message: "Enter a secret to verify HS256/384/512 signature." };
  }

  const hashName = params.alg ? HMAC_HASH_MAP[params.alg] : undefined;
  if (!hashName) {
    return {
      status: "unsupported-alg",
      message: `Algorithm "${params.alg || "unknown"}" is not an HMAC algorithm (HS256/HS384/HS512). Asymmetric signatures require a public key.`,
    };
  }

  if (typeof globalThis.crypto === "undefined" || !globalThis.crypto.subtle) {
    return {
      status: "invalid",
      message: "Web Crypto subtle API is unavailable in this environment.",
    };
  }

  try {
    const sigBytes = base64UrlToBytes(params.signaturePart);
    const key = await globalThis.crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(params.secret),
      { name: "HMAC", hash: { name: hashName } },
      false,
      ["verify"]
    );
    const valid = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      new Uint8Array(sigBytes).buffer,
      new TextEncoder().encode(params.signingInput)
    );
    return valid
      ? { status: "verified", message: `Signature verified (${params.alg}).` }
      : { status: "invalid", message: `Invalid signature for ${params.alg}.` };
  } catch (err) {
    return {
      status: "invalid",
      message: err instanceof Error ? err.message : "Signature verification failed.",
    };
  }
}
