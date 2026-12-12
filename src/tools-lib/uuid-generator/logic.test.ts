import { describe, expect, it } from "vitest";
import {
  formatUuid,
  generateUuidBatch,
  generateUuidV4,
  generateUuidV7,
} from "./logic";

const UUID_V4_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const UUID_V7_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("uuid-generator logic", () => {
  it("generates valid RFC UUID v4 and v7 formats", () => {
    const v4 = generateUuidV4();
    const v7 = generateUuidV7();
    expect(v4).toMatch(UUID_V4_RE);
    expect(v7).toMatch(UUID_V7_RE);
  });

  it("encodes exact 48-bit Unix ms timestamp into UUID v7", () => {
    const ts = 1765556889123;
    const v7 = generateUuidV7(ts);
    const hexPrefix = v7.replace(/-/g, "").slice(0, 12);
    expect(Number.parseInt(hexPrefix, 16)).toBe(ts);
    expect(v7[14]).toBe("7");
  });

  it("sorts UUID v7 chronologically across distinct timestamps", () => {
    const earlier = generateUuidV7(1_700_000_000_000);
    const later = generateUuidV7(1_700_000_001_000);
    expect(earlier < later).toBe(true);
  });

  it("rejects invalid counts outside 1..1000", () => {
    const zero = generateUuidBatch({
      version: "v4",
      count: 0,
      uppercase: false,
      noHyphens: false,
    });
    expect(zero.ok).toBe(false);

    const tooMany = generateUuidBatch({
      version: "v7",
      count: 1001,
      uppercase: false,
      noHyphens: false,
    });
    expect(tooMany.ok).toBe(false);
  });

  it("generates maximum 1000 unique UUIDs with uppercase and noHyphens formatting", () => {
    const batch = generateUuidBatch({
      version: "v7",
      count: 1000,
      uppercase: true,
      noHyphens: true,
    });
    expect(batch.ok).toBe(true);
    expect(batch.uuids).toHaveLength(1000);
    expect(new Set(batch.uuids).size).toBe(1000);
    expect(batch.uuids[0]).toMatch(/^[0-9A-F]{32}$/);
    expect(formatUuid("0193a2b0-7000-7000-8000-000000000000", true, true)).toBe(
      "0193A2B0700070008000000000000000"
    );
  });
});
