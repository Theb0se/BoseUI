import { describe, expect, it } from "vitest";
import { buildOgMetaTags, getOgDimensions, wrapTextLines } from "./logic";

describe("og-image-generator logic", () => {
  it("returns exact dimensions for 1200x630 and 1:1 presets", () => {
    expect(getOgDimensions("1200x630")).toEqual({ width: 1200, height: 630 });
    expect(getOgDimensions("1200x1200")).toEqual({ width: 1200, height: 1200 });
  });

  it("wraps lines cleanly and truncates overflow with an ellipsis", () => {
    const measure = (s: string) => s.length * 10;
    const lines = wrapTextLines(
      "Build fast browser-only developer tools with crisp Geist typography",
      180,
      2,
      measure
    );
    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith("…")).toBe(true);
    expect(measure(lines[1])).toBeLessThanOrEqual(180);

    expect(wrapTextLines("", 200, 3, measure)).toEqual([]);
  });

  it("generates escaped og and twitter meta tags matching aspect ratio", () => {
    const html = buildOgMetaTags({
      title: 'BoseUI "v2" & Tools',
      subtitle: "Zero-upload utilities",
      aspect: "1200x1200",
    });
    expect(html).toContain('content="BoseUI &quot;v2&quot; &amp; Tools"');
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:image:height" content="1200"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
  });
});
