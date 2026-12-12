import { describe, expect, it } from "vitest";
import {
  base64ToBytes,
  bytesToBase64,
  encodeBinaryFileToBase64,
  processBase64Text,
} from "./logic";

describe("base64 logic", () => {
  it("handles empty input", () => {
    const res = processBase64Text("", {
      mode: "encode",
      urlSafe: false,
      omitPadding: false,
    });
    expect(res.ok).toBe(true);
    expect(res.output).toBe("");
  });

  it("round-trips UTF-8 unicode strings cleanly", () => {
    const original = "BoseUI — Kinetic React & Hooks 🚀 Zürich こんにちは";
    const enc = processBase64Text(original, {
      mode: "encode",
      urlSafe: false,
      omitPadding: false,
    });
    expect(enc.ok).toBe(true);
    const dec = processBase64Text(enc.output, {
      mode: "decode",
      urlSafe: false,
      omitPadding: false,
    });
    expect(dec.ok).toBe(true);
    expect(dec.output).toBe(original);
  });

  it("supports URL-safe variant without padding and decodes it back", () => {
    const original = "https://boseui.site/tools?a=1+2&b=3/4";
    const enc = processBase64Text(original, {
      mode: "encode",
      urlSafe: true,
      omitPadding: true,
    });
    expect(enc.ok).toBe(true);
    expect(enc.output).not.toContain("+");
    expect(enc.output).not.toContain("/");
    expect(enc.output).not.toContain("=");

    const dec = processBase64Text(enc.output, {
      mode: "decode",
      urlSafe: true,
      omitPadding: true,
    });
    expect(dec.ok).toBe(true);
    expect(dec.output).toBe(original);
  });

  it("rejects invalid Base64 characters cleanly", () => {
    const dec = processBase64Text("not!valid@base64###", {
      mode: "decode",
      urlSafe: false,
      omitPadding: false,
    });
    expect(dec.ok).toBe(false);
    expect(dec.error).toContain("invalid Base64");
  });

  it("encodes binary file buffers as image data URLs", () => {
    const bytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const res = encodeBinaryFileToBase64(bytes.buffer, "image/png", {
      urlSafe: false,
      omitPadding: false,
      asDataUrl: true,
    });
    expect(res.ok).toBe(true);
    expect(res.output.startsWith("data:image/png;base64,")).toBe(true);
    expect(res.isImageDataUrl).toBe(true);
    const decoded = base64ToBytes(res.output);
    expect(decoded.detectedMime).toBe("image/png");
    expect(Array.from(decoded.bytes)).toEqual(Array.from(bytes));
  });

  it("handles very large buffers (> 1.5 MB) without stack overflow", () => {
    const size = 1_500_000;
    const bytes = new Uint8Array(size);
    for (let i = 0; i < size; i++) bytes[i] = i % 256;
    const encoded = bytesToBase64(bytes);
    const decoded = base64ToBytes(encoded);
    expect(decoded.bytes.length).toBe(size);
    expect(decoded.bytes[123456]).toBe(123456 % 256);
  });
});
