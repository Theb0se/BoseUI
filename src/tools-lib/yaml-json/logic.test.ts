import { describe, expect, it } from "vitest";
import { convertYamlJson } from "./logic";

describe("yaml-json logic", () => {
  it("handles empty input", () => {
    const res = convertYamlJson("", {
      mode: "yaml-to-json",
      indent: 2,
      sortKeys: false,
    });
    expect(res.ok).toBe(true);
    expect(res.output).toBe("");
  });

  it("converts multi-document YAML and expands anchors with warning", () => {
    const yaml = [
      "# comment dropped",
      "defaults: &def",
      "  retries: 3",
      "service:",
      "  <<: *def",
      "  name: boseui",
      "---",
      "secondDoc: true",
    ].join("\n");

    const res = convertYamlJson(yaml, {
      mode: "yaml-to-json",
      indent: 2,
      sortKeys: true,
    });
    expect(res.ok).toBe(true);
    expect(res.documentCount).toBe(2);
    expect(res.hasCommentsOrAnchorsWarning).toBe(true);
    const parsed = JSON.parse(res.output);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed[0].service.retries).toBe(3);
    expect(parsed[1].secondDoc).toBe(true);
  });

  it("reports line and column on invalid YAML", () => {
    const badYaml = "name: boseui\nbad:\n  - one\n    two: [unclosed";
    const res = convertYamlJson(badYaml, {
      mode: "yaml-to-json",
      indent: 2,
      sortKeys: false,
    });
    expect(res.ok).toBe(false);
    expect(res.error?.line).toBeGreaterThanOrEqual(1);
    expect(res.error?.column).toBeGreaterThanOrEqual(1);
  });

  it("round-trips JSON -> YAML -> JSON cleanly", () => {
    const json = '{"a":1,"nested":{"ok":true,"tags":["x","y"]}}';
    const toYaml = convertYamlJson(json, {
      mode: "json-to-yaml",
      indent: 2,
      sortKeys: false,
    });
    expect(toYaml.ok).toBe(true);
    const backJson = convertYamlJson(toYaml.output, {
      mode: "yaml-to-json",
      indent: 2,
      sortKeys: false,
    });
    expect(backJson.ok).toBe(true);
    expect(JSON.parse(backJson.output)).toEqual(JSON.parse(json));
  });
});
