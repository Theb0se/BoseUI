import { describe, expect, it } from "vitest";
import { decodeJwt, verifyJwtHmacSignature } from "./logic";

function toBase64Url(input: string | Uint8Array): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signHs256Jwt(
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
  secret: string
): Promise<string> {
  const signingInput = `${toBase64Url(JSON.stringify(header))}.${toBase64Url(
    JSON.stringify(payload)
  )}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: { name: "SHA-256" } },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(signingInput)
  );
  return `${signingInput}.${toBase64Url(new Uint8Array(sig))}`;
}

describe("jwt-decoder logic", () => {
  it("handles empty input", () => {
    const res = decodeJwt("");
    expect(res.ok).toBe(true);
    expect(res.output).toBe("");
  });

  it("rejects malformed JWT segments", () => {
    const twoParts = decodeJwt("abc.def");
    expect(twoParts.ok).toBe(false);
    expect(twoParts.error).toContain("3 dot-separated");

    const badB64 = decodeJwt("!!!.@@@.###");
    expect(badB64.ok).toBe(false);
  });

  it("decodes unicode claims, extracts exp/iat/nbf, and verifies HS256 signature", async () => {
    const secret = "dev-only-test-secret";
    const nowSec = Math.floor(Date.now() / 1000);
    const token = await signHs256Jwt(
      { alg: "HS256", typ: "JWT" },
      {
        sub: "usr_123",
        name: "Rishabh Bose 🚀",
        iat: nowSec - 60,
        exp: nowSec + 3600,
      },
      secret
    );

    const decoded = decodeJwt(token, nowSec * 1000);
    expect(decoded.ok).toBe(true);
    expect(decoded.alg).toBe("HS256");
    expect(decoded.payload?.name).toBe("Rishabh Bose 🚀");
    expect(decoded.claimTimes.find((c) => c.claim === "exp")?.isExpired).toBe(false);

    const okVerify = await verifyJwtHmacSignature({
      alg: decoded.alg,
      signingInput: decoded.signingInput,
      signaturePart: decoded.signaturePart,
      secret,
    });
    expect(okVerify.status).toBe("verified");

    const badVerify = await verifyJwtHmacSignature({
      alg: decoded.alg,
      signingInput: decoded.signingInput,
      signaturePart: decoded.signaturePart,
      secret: "wrong-secret",
    });
    expect(badVerify.status).toBe("invalid");
  });
});
