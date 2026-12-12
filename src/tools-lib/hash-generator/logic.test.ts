import { describe, expect, it } from "vitest";
import {
  compareDigests,
  computeHashFromBytes,
  computeHashFromText,
} from "./logic";

describe("hash-generator logic", () => {
  it("handles empty input", async () => {
    const res = await computeHashFromText("", {
      algorithm: "SHA-256",
      format: "hex",
      hmacEnabled: false,
      hmacSecret: "",
    });
    expect(res.ok).toBe(true);
    expect(res.digest).toBe("");
  });

  it("computes standard SHA-256 digest matching RFC/NIST test vector", async () => {
    const res = await computeHashFromText("abc", {
      algorithm: "SHA-256",
      format: "hex",
      hmacEnabled: false,
      hmacSecret: "",
    });
    expect(res.ok).toBe(true);
    expect(res.digest).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
  });

  it("hashes unicode UTF-8 bytes and supports HMAC-SHA256", async () => {
    const hmac = await computeHashFromText("café-🚀", {
      algorithm: "SHA-256",
      format: "hex",
      hmacEnabled: true,
      hmacSecret: "test-secret",
    });
    expect(hmac.ok).toBe(true);
    expect(hmac.digest).toHaveLength(64);
  });

  it("errors cleanly when HMAC is enabled with empty secret", async () => {
    const res = await computeHashFromText("payload", {
      algorithm: "SHA-256",
      format: "hex",
      hmacEnabled: true,
      hmacSecret: "",
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain("secret");
  });

  it("compares digests case-insensitively in hex and strictly in base64", () => {
    expect(compareDigests("abcd", "ABCD", "hex")).toBe("match");
    expect(compareDigests("abcd", "abce", "hex")).toBe("mismatch");
    expect(compareDigests("AbCd==", "abcd==", "base64")).toBe("mismatch");
    expect(compareDigests("abcd", "", "hex")).toBe("empty");
  });

  it("handles large binary input (> 1 MB)", async () => {
    const bytes = new Uint8Array(1_200_000);
    bytes.fill(65);
    const res = await computeHashFromBytes(bytes, {
      algorithm: "SHA-512",
      format: "base64",
      hmacEnabled: false,
      hmacSecret: "",
    });
    expect(res.ok).toBe(true);
    expect(res.digest.length).toBeGreaterThan(20);
  });
});
