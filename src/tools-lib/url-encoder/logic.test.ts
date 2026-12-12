import { describe, expect, it } from "vitest";
import { parseQueryParameters, processUrl } from "./logic";

describe("url-encoder logic", () => {
  it("handles empty input", () => {
    const res = processUrl("", { mode: "encode", scope: "component", plusAsSpace: true });
    expect(res.ok).toBe(true);
    expect(res.output).toBe("");
    expect(res.queryParams).toEqual([]);
  });

  it("round-trips unicode text in component mode", () => {
    const original = "city=Zürich&msg=hello world & café 🚀";
    const encoded = processUrl(original, {
      mode: "encode",
      scope: "component",
      plusAsSpace: false,
    });
    expect(encoded.ok).toBe(true);
    expect(encoded.output).toContain("%26");
    expect(encoded.output).toContain("%F0%9F%9A%80");

    const decoded = processUrl(encoded.output, {
      mode: "decode",
      scope: "component",
      plusAsSpace: false,
    });
    expect(decoded.ok).toBe(true);
    expect(decoded.output).toBe(original);
  });

  it("preserves URL structure in full URL mode", () => {
    const url = "https://boseui.site/tools?q=hello world&tag=Zürich";
    const encoded = processUrl(url, { mode: "encode", scope: "full", plusAsSpace: true });
    expect(encoded.ok).toBe(true);
    expect(encoded.output).toBe(
      "https://boseui.site/tools?q=hello%20world&tag=Z%C3%BCrich"
    );
    expect(encoded.queryParams).toEqual([
      { key: "q", value: "hello world" },
      { key: "tag", value: "Zürich" },
    ]);
  });

  it("reports malformed percent sequences", () => {
    const res = processUrl("bad=%E0%A4%A", {
      mode: "decode",
      scope: "component",
      plusAsSpace: true,
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain("Malformed");
  });

  it("parses repeated query string keys and plus signs", () => {
    const params = parseQueryParameters("?tag=react&tag=typescript&q=hello+world#top");
    expect(params).toEqual([
      { key: "tag", value: "react" },
      { key: "tag", value: "typescript" },
      { key: "q", value: "hello world" },
    ]);
  });

  it("handles very large query strings (> 1 MB)", () => {
    const big = "value=" + "a b c ".repeat(200_000);
    expect(big.length).toBeGreaterThan(1_000_000);
    const enc = processUrl(big, { mode: "encode", scope: "component", plusAsSpace: true });
    expect(enc.ok).toBe(true);
    const dec = processUrl(enc.output, {
      mode: "decode",
      scope: "component",
      plusAsSpace: true,
    });
    expect(dec.ok).toBe(true);
    expect(dec.output).toBe(big);
  });
});
