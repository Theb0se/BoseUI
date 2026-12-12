import { describe, expect, it } from "vitest";
import { processJson, sortJsonKeys } from "./logic";

describe("json-formatter logic", () => {
  it("handles empty input cleanly", () => {
    const res = processJson("", { mode: "format", indent: "2", sortKeys: false });
    expect(res.ok).toBe(true);
    expect(res.output).toBe("");
    expect(res.bytesSaved).toBe(0);
  });

  it("formats and sorts keys recursively without reordering arrays", () => {
    const input = '{"z":1,"a":[{"d":4,"b":2}],"m":"hello"}';
    const res = processJson(input, { mode: "format", indent: "2", sortKeys: true });
    expect(res.ok).toBe(true);
    expect(res.output).toBe(
      `{\n  "a": [\n    {\n      "b": 2,\n      "d": 4\n    }\n  ],\n  "m": "hello",\n  "z": 1\n}`
    );
    expect(sortJsonKeys([3, 1, 2])).toEqual([3, 1, 2]);
  });

  it("minifies JSON and computes exact byte savings", () => {
    const input = '{\n  "alpha": 1,\n  "beta": [true, false]\n}';
    const res = processJson(input, { mode: "minify", indent: "2", sortKeys: false });
    expect(res.ok).toBe(true);
    expect(res.output).toBe('{"alpha":1,"beta":[true,false]}');
    expect(res.bytesSaved).toBeGreaterThan(0);
    expect(res.percentSaved).toBeGreaterThan(0);
  });

  it("reports line and column on invalid JSON", () => {
    const input = '{\n  "name": "BoseUI",\n  "bad": true,\n}';
    const res = processJson(input, { mode: "validate", indent: "2", sortKeys: false });
    expect(res.ok).toBe(false);
    expect(res.error?.message).toBeTruthy();
    expect(res.error?.line).toBeGreaterThanOrEqual(3);
    expect(res.error?.column).toBeGreaterThanOrEqual(1);
  });

  it("preserves unicode characters and performs format -> minify -> format round trip", () => {
    const input = '{"emoji":"🚀","city":"Zürich","jp":"こんにちは"}';
    const formatted = processJson(input, { mode: "format", indent: "tab", sortKeys: false });
    expect(formatted.ok).toBe(true);
    expect(formatted.output).toContain("\t");
    expect(formatted.output).toContain("🚀");

    const minified = processJson(formatted.output, {
      mode: "minify",
      indent: "2",
      sortKeys: false,
    });
    expect(minified.ok).toBe(true);
    expect(minified.output).toBe(input);
  });

  it("handles very large JSON payloads (> 1 MB)", () => {
    const items = Array.from({ length: 25000 }, (_, i) => ({
      id: i,
      label: `item-${i}`,
      active: i % 2 === 0,
    }));
    const large = JSON.stringify(items);
    expect(large.length).toBeGreaterThan(1_000_000);
    const res = processJson(large, { mode: "minify", indent: "2", sortKeys: false });
    expect(res.ok).toBe(true);
    expect(res.outputBytes).toBe(res.inputBytes);
  });
});
