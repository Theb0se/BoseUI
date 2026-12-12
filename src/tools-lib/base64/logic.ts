export type Base64Mode = "encode" | "decode";

export interface Base64Options {
  mode: Base64Mode;
  urlSafe: boolean;
  omitPadding: boolean;
  dataUrlMime?: string;
}

export interface Base64Result {
  ok: boolean;
  output: string;
  detectedMime?: string;
  isImageDataUrl?: boolean;
  error?: string;
  durationMs: number;
}

export function bytesToBase64(
  bytes: Uint8Array,
  options: { urlSafe?: boolean; omitPadding?: boolean } = {}
): string {
  // Chunked conversion avoids Maximum call stack size exceeded on large inputs
  const CHUNK_SIZE = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    const slice = bytes.subarray(i, i + CHUNK_SIZE);
    binary += String.fromCharCode.apply(null, Array.from(slice));
  }
  let encoded = btoa(binary);
  if (options.urlSafe) {
    encoded = encoded.replace(/\+/g, "-").replace(/\//g, "_");
  }
  if (options.omitPadding) {
    encoded = encoded.replace(/=+$/, "");
  }
  return encoded;
}

export function base64ToBytes(rawInput: string): {
  bytes: Uint8Array;
  detectedMime?: string;
} {
  let cleaned = rawInput.trim();
  let detectedMime: string | undefined;

  const dataUrlMatch = cleaned.match(/^data:([^;,]+)?;base64,(.*)$/is);
  if (dataUrlMatch) {
    detectedMime = dataUrlMatch[1] || "application/octet-stream";
    cleaned = dataUrlMatch[2];
  }

  // Strip all whitespace inside Base64 payloads
  cleaned = cleaned.replace(/\s+/g, "");

  if (!cleaned) {
    return { bytes: new Uint8Array(0), detectedMime };
  }

  // Normalize URL-safe alphabet back to standard Base64
  const standard = cleaned.replace(/-/g, "+").replace(/_/g, "/");

  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(standard)) {
    throw new Error("Input contains invalid Base64 characters.");
  }

  if (standard.length % 4 === 1) {
    throw new Error("Invalid Base64 length (cannot be 1 mod 4 characters).");
  }

  const padded =
    standard.length % 4 === 0
      ? standard
      : standard + "=".repeat(4 - (standard.length % 4));

  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { bytes, detectedMime };
}

export function processBase64Text(
  input: string,
  options: Base64Options
): Base64Result {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!input) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return { ok: true, output: "", durationMs: Math.max(0, end - start) };
  }

  try {
    if (options.mode === "encode") {
      const bytes = new TextEncoder().encode(input);
      const encoded = bytesToBase64(bytes, {
        urlSafe: options.urlSafe,
        omitPadding: options.omitPadding,
      });
      const output = options.dataUrlMime
        ? `data:${options.dataUrlMime};base64,${encoded}`
        : encoded;
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: true,
        output,
        isImageDataUrl: Boolean(
          options.dataUrlMime && options.dataUrlMime.startsWith("image/")
        ),
        durationMs: Math.max(0, end - start),
      };
    } else {
      const { bytes, detectedMime } = base64ToBytes(input);
      const output = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: true,
        output,
        detectedMime,
        isImageDataUrl: Boolean(detectedMime && detectedMime.startsWith("image/")),
        durationMs: Math.max(0, end - start),
      };
    }
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : "Failed to process Base64.",
      durationMs: Math.max(0, end - start),
    };
  }
}

export function encodeBinaryFileToBase64(
  buffer: ArrayBuffer,
  mimeType: string,
  options: { urlSafe: boolean; omitPadding: boolean; asDataUrl: boolean }
): Base64Result {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const bytes = new Uint8Array(buffer);
  const encoded = bytesToBase64(bytes, {
    urlSafe: options.urlSafe,
    omitPadding: options.omitPadding,
  });
  const safeMime = mimeType || "application/octet-stream";
  const output = options.asDataUrl ? `data:${safeMime};base64,${encoded}` : encoded;
  const end = typeof performance !== "undefined" ? performance.now() : Date.now();

  return {
    ok: true,
    output,
    detectedMime: safeMime,
    isImageDataUrl: safeMime.startsWith("image/"),
    durationMs: Math.max(0, end - start),
  };
}
