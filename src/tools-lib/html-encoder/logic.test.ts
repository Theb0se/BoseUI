import { describe, expect, it } from "vitest";
import { processHtmlEntities } from "./logic";

describe("html-encoder logic", () => {
  it("handles empty input", () => {
    const res = processHtmlEntities("", {
      mode: "encode",
      scope: "required",
      entityFormat: "named",
    });
    expect(res.ok).toBe(true);
    expect(res.output).toBe("");
  });

  it("encodes required characters and non-ASCII unicode in named, decimal, and hex modes", () => {
    const req = processHtmlEntities(`<a href="x&y">café 🚀</a>`, {
      mode: "encode",
      scope: "required",
      entityFormat: "named",
    });
    expect(req.output).toBe(`&lt;a href=&quot;x&amp;y&quot;&gt;café 🚀&lt;/a&gt;`);

    const nonAsciiDec = processHtmlEntities(`© 🚀`, {
      mode: "encode",
      scope: "non-ascii",
      entityFormat: "decimal",
    });
    expect(nonAsciiDec.output).toBe(`&#169; &#128640;`);

    const nonAsciiHex = processHtmlEntities(`© 🚀`, {
      mode: "encode",
      scope: "non-ascii",
      entityFormat: "hex",
    });
    expect(nonAsciiHex.output).toBe(`&#xA9; &#x1F680;`);
  });

  it("handles single-pass decoding, double-escaped entities, missing semicolons, and invalid refs", () => {
    const doubleEscaped = processHtmlEntities("&amp;amp; &lt;b&gt;", {
      mode: "decode",
      scope: "required",
      entityFormat: "named",
    });
    expect(doubleEscaped.output).toBe("&amp; <b>");

    const missingSemi = processHtmlEntities("a &amp b &copy &#65 &#x42", {
      mode: "decode",
      scope: "required",
      entityFormat: "named",
    });
    expect(missingSemi.output).toBe("a & b © A B");

    const invalidRefs = processHtmlEntities("&unknown; &#99999999; &#xD800; &#0;", {
      mode: "decode",
      scope: "required",
      entityFormat: "named",
    });
    expect(invalidRefs.output).toBe("&unknown; \uFFFD \uFFFD \uFFFD");
  });

  it("round-trips unicode text cleanly", () => {
    const original = `<div data-note="Zürich & Tokyo 🚀">100%</div>`;
    const encoded = processHtmlEntities(original, {
      mode: "encode",
      scope: "non-ascii",
      entityFormat: "hex",
    });
    const decoded = processHtmlEntities(encoded.output, {
      mode: "decode",
      scope: "non-ascii",
      entityFormat: "hex",
    });
    expect(decoded.output).toBe(original);
  });
});
