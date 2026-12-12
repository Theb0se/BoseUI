export type HashAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";
export type HashOutputFormat = "hex" | "HEX" | "base64";

export interface HashOptions {
  algorithm: HashAlgorithm;
  format: HashOutputFormat;
  hmacEnabled: boolean;
  hmacSecret: string;
}

export interface HashResult {
  ok: boolean;
  digest: string;
  allDigests?: Partial<Record<HashAlgorithm, string>>;
  error?: string;
  durationMs: number;
}

export function formatDigestBytes(bytes: Uint8Array, format: HashOutputFormat): string {
  if (format === "base64") {
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return format === "HEX" ? hex.toUpperCase() : hex;
}

export function compareDigests(
  computed: string,
  expected: string,
  format: HashOutputFormat
): "empty" | "match" | "mismatch" {
  const cleanExpected = expected.trim();
  if (!cleanExpected || !computed) return "empty";
  if (format === "base64") {
    return computed === cleanExpected ? "match" : "mismatch";
  }
  return computed.toLowerCase() === cleanExpected.toLowerCase()
    ? "match"
    : "mismatch";
}

export async function computeHashFromBytes(
  data: Uint8Array,
  options: HashOptions
): Promise<HashResult> {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();

  if (typeof globalThis.crypto === "undefined" || !globalThis.crypto.subtle) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      digest: "",
      error: "Web Crypto subtle API is unavailable in this context.",
      durationMs: Math.max(0, end - start),
    };
  }

  try {
    const bufferCopy = new Uint8Array(data).buffer;
    if (options.hmacEnabled) {
      const secretBytes = new TextEncoder().encode(options.hmacSecret);
      if (secretBytes.length === 0) {
        const end = typeof performance !== "undefined" ? performance.now() : Date.now();
        return {
          ok: false,
          digest: "",
          error: "Enter an HMAC secret key or disable HMAC mode.",
          durationMs: Math.max(0, end - start),
        };
      }
      const key = await globalThis.crypto.subtle.importKey(
        "raw",
        secretBytes,
        { name: "HMAC", hash: { name: options.algorithm } },
        false,
        ["sign"]
      );
      const sigBuffer = await globalThis.crypto.subtle.sign("HMAC", key, bufferCopy);
      const digest = formatDigestBytes(new Uint8Array(sigBuffer), options.format);
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: true,
        digest,
        allDigests: { [options.algorithm]: digest },
        durationMs: Math.max(0, end - start),
      };
    }

    const algorithms: HashAlgorithm[] = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];
    const entries = await Promise.all(
      algorithms.map(async (alg) => {
        const hashBuf = await globalThis.crypto.subtle.digest(alg, bufferCopy);
        return [alg, formatDigestBytes(new Uint8Array(hashBuf), options.format)] as const;
      })
    );
    const allDigests: Partial<Record<HashAlgorithm, string>> = {};
    for (const [alg, val] of entries) {
      allDigests[alg] = val;
    }

    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      digest: allDigests[options.algorithm] ?? "",
      allDigests,
      durationMs: Math.max(0, end - start),
    };
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      digest: "",
      error: err instanceof Error ? err.message : "Failed to compute digest.",
      durationMs: Math.max(0, end - start),
    };
  }
}

export async function computeHashFromText(
  text: string,
  options: HashOptions
): Promise<HashResult> {
  if (!text) {
    return { ok: true, digest: "", durationMs: 0 };
  }
  const bytes = new TextEncoder().encode(text);
  return computeHashFromBytes(bytes, options);
}
