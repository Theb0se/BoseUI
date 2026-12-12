import { describe, expect, it } from "vitest";
import { computeDiff, myersDiff } from "./logic";

describe("diff-checker logic", () => {
  it("computes exact Myers shortest edit script", () => {
    const ops = myersDiff(["a", "b", "c", "d"], ["a", "x", "c", "y", "d"]);
    expect(ops.filter((o) => o.type === "remove").map((o) => o.value)).toEqual(["b"]);
    expect(ops.filter((o) => o.type === "add").map((o) => o.value)).toEqual(["x", "y"]);
    expect(ops.filter((o) => o.type === "equal").map((o) => o.value)).toEqual([
      "a",
      "c",
      "d",
    ]);
  });

  it("ignores key order and whitespace in JSON mode", () => {
    const left = `{"b": 2, "a": 1, "nested": {"y": true, "x": false}}`;
    const right = `{\n  "nested": { "x": false, "y": true },\n  "a": 1,\n  "b": 2\n}`;
    const res = computeDiff(left, right, {
      mode: "json",
      granularity: "line",
      ignoreWhitespace: false,
      ignoreCase: false,
      contextLines: 3,
    });
    expect(res.ok).toBe(true);
    expect(res.additions).toBe(0);
    expect(res.deletions).toBe(0);
    expect(res.unifiedDiff).toBe("");
  });

  it("supports ignoreWhitespace, ignoreCase, word/char granularity, and unified diff", () => {
    const res = computeDiff("Hello   world\nline two", "hello world\nline three", {
      mode: "text",
      granularity: "line",
      ignoreWhitespace: true,
      ignoreCase: true,
      contextLines: 1,
    });
    expect(res.ok).toBe(true);
    expect(res.additions).toBe(1);
    expect(res.deletions).toBe(1);
    expect(res.unifiedDiff).toContain("-line two");
    expect(res.unifiedDiff).toContain("+line three");

    const wordDiff = computeDiff("fast react ui", "fast typed ui", {
      mode: "text",
      granularity: "word",
      ignoreWhitespace: false,
      ignoreCase: false,
      contextLines: 3,
    });
    expect(wordDiff.additions).toBe(1);
    expect(wordDiff.deletions).toBe(1);
  });

  it("handles large inputs (> 200 KB) cleanly with linear-space Myers", () => {
    const leftLines = Array.from({ length: 6000 }, (_, i) => `row_${i}_value_alpha_beta`);
    const rightLines = [...leftLines];
    rightLines[1200] = "row_1200_modified";
    rightLines.splice(4500, 0, "row_inserted_here");
    const left = leftLines.join("\n");
    const right = rightLines.join("\n");
    expect(left.length + right.length).toBeGreaterThan(200_000);

    const res = computeDiff(left, right, {
      mode: "text",
      granularity: "line",
      ignoreWhitespace: false,
      ignoreCase: false,
      contextLines: 2,
    });
    expect(res.ok).toBe(true);
    expect(res.additions).toBe(2);
    expect(res.deletions).toBe(1);
  });
});
