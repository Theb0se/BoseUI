import { describe, expect, it } from "vitest";
import {
  HTTP_STATUS_CODES,
  filterHttpStatusCodes,
  getHttpStatusByCode,
} from "./logic";

describe("http-status-codes logic", () => {
  it("contains standard IANA codes across 1xx to 5xx without duplicates", () => {
    const codes = HTTP_STATUS_CODES.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes).toContain(100);
    expect(codes).toContain(103);
    expect(codes).toContain(200);
    expect(codes).toContain(308);
    expect(codes).toContain(404);
    expect(codes).toContain(422);
    expect(codes).toContain(429);
    expect(codes).toContain(451);
    expect(codes).toContain(504);
    expect(codes).toContain(511);
    // IANA reserves 306 and 418 as Unused
    expect(codes).not.toContain(306);
    expect(codes).not.toContain(418);
  });

  it("filters by numeric code, keyword, and category", () => {
    expect(filterHttpStatusCodes({ query: "404", category: "All" })[0]?.code).toBe(404);
    expect(
      filterHttpStatusCodes({ query: "rate", category: "4xx" }).some((c) => c.code === 429)
    ).toBe(true);
    expect(
      filterHttpStatusCodes({ query: "404", category: "2xx" })
    ).toHaveLength(0);
    expect(getHttpStatusByCode(422)?.name).toBe("Unprocessable Content");
  });

  it("has valid relatedCodes references inside the dataset", () => {
    const validSet = new Set(HTTP_STATUS_CODES.map((c) => c.code));
    for (const entry of HTTP_STATUS_CODES) {
      for (const rel of entry.relatedCodes) {
        expect(validSet.has(rel)).toBe(true);
      }
    }
  });
});
