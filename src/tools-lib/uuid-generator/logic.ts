export type UuidVersion = "v4" | "v7";

export interface UuidOptions {
  version: UuidVersion;
  count: number;
  uppercase: boolean;
  noHyphens: boolean;
  timestampMs?: number;
}

export interface UuidBatchResult {
  ok: boolean;
  uuids: string[];
  output: string;
  error?: string;
  durationMs: number;
}

function getCryptoRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
    return bytes;
  }
  throw new Error("Web Crypto crypto.getRandomValues is unavailable in this environment.");
}

function bytesToUuidHex(bytes: Uint8Array): string {
  const hex: string[] = [];
  for (let i = 0; i < 16; i++) {
    hex.push(bytes[i].toString(16).padStart(2, "0"));
  }
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex
    .slice(6, 8)
    .join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
}

/**
 * Generates an RFC 9562 UUID v4 using Web Crypto.
 */
export function generateUuidV4(): string {
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  const bytes = getCryptoRandomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 10xx
  return bytesToUuidHex(bytes);
}

/**
 * Generates an RFC 9562 UUID v7:
 * - 48 bits: big-endian Unix epoch milliseconds
 * - 4 bits: version 0b0111 (7)
 * - 12 bits: rand_a
 * - 2 bits: variant 0b10
 * - 62 bits: rand_b
 */
export function generateUuidV7(timestampMs = Date.now()): string {
  const bytes = getCryptoRandomBytes(16);
  const ts = Math.max(0, Math.floor(timestampMs));

  // Encode 48-bit big-endian Unix ms timestamp into bytes[0..5]
  bytes[0] = Math.floor(ts / 2 ** 40) & 0xff;
  bytes[1] = Math.floor(ts / 2 ** 32) & 0xff;
  bytes[2] = (ts >>> 24) & 0xff;
  bytes[3] = (ts >>> 16) & 0xff;
  bytes[4] = (ts >>> 8) & 0xff;
  bytes[5] = ts & 0xff;

  // Set version 7 (0111) in top 4 bits of byte 6
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  // Set RFC variant (10) in top 2 bits of byte 8
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  return bytesToUuidHex(bytes);
}

export function formatUuid(uuid: string, uppercase: boolean, noHyphens: boolean): string {
  let out = noHyphens ? uuid.replace(/-/g, "") : uuid;
  return uppercase ? out.toUpperCase() : out.toLowerCase();
}

export function generateUuidBatch(options: UuidOptions): UuidBatchResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const count = Math.floor(options.count);

  if (!Number.isFinite(count) || count < 1 || count > 1000) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      uuids: [],
      output: "",
      error: "Count must be an integer between 1 and 1000.",
      durationMs: Math.max(0, end - start),
    };
  }

  const baseTs = options.timestampMs ?? Date.now();
  const uuids: string[] = [];
  for (let i = 0; i < count; i++) {
    const raw =
      options.version === "v7"
        ? generateUuidV7(baseTs)
        : generateUuidV4();
    uuids.push(formatUuid(raw, options.uppercase, options.noHyphens));
  }

  const end = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    ok: true,
    uuids,
    output: uuids.join("\n"),
    durationMs: Math.max(0, end - start),
  };
}
