import { describe, expect, it } from "vitest";
import { jsonToTypeScript } from "./logic";

describe("json-to-typescript logic", () => {
  it("handles empty and invalid JSON cleanly", () => {
    expect(
      jsonToTypeScript("", {
        rootName: "Config",
        declarationKind: "interface",
        useExport: true,
        readonlyProps: false,
        allOptional: false,
      }).output
    ).toBe("");

    const bad = jsonToTypeScript("{bad", {
      rootName: "Config",
      declarationKind: "interface",
      useExport: true,
      readonlyProps: false,
      allOptional: false,
    });
    expect(bad.ok).toBe(false);
  });

  it("merges array object shapes, marks differing keys optional, and notes difference", () => {
    const json = JSON.stringify({
      users: [
        { id: 1, name: "A", role: "admin" },
        { id: 2, name: "B", nickname: null },
      ],
      createdAt: "2026-12-12T10:58:09Z",
      "content-type": "application/json",
    });

    const res = jsonToTypeScript(json, {
      rootName: "ApiResponse",
      declarationKind: "interface",
      useExport: true,
      readonlyProps: true,
      allOptional: false,
    });
    expect(res.ok).toBe(true);
    expect(res.arrayShapeDiffers).toBe(true);
    expect(res.output).toContain("export interface ApiResponse");
    expect(res.output).toContain("readonly createdAt: string;");
    expect(res.output).toContain('readonly "content-type": string;');
    expect(res.output).toContain("readonly role?: string;");
    expect(res.output).toContain("readonly nickname?: null;");
  });

  it("supports top-level primitives/unions and type keyword", () => {
    const res = jsonToTypeScript(`[1, "two", null]`, {
      rootName: "MixedList",
      declarationKind: "type",
      useExport: false,
      readonlyProps: false,
      allOptional: false,
    });
    expect(res.ok).toBe(true);
    expect(res.output).toContain("type MixedList = (number | string | null)[];");
  });
});
