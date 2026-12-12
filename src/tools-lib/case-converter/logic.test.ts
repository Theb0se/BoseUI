import { describe, expect, it } from "vitest";
import { convertCaseText, convertLineToCase, tokenizeWords } from "./logic";

describe("case-converter logic", () => {
  it("handles empty input", () => {
    const res = convertCaseText("", "camelCase");
    expect(res.ok).toBe(true);
    expect(res.output).toBe("");
  });

  it("splits acronyms and numbers cleanly", () => {
    expect(tokenizeWords("getHTTPResponseCode")).toEqual([
      "get",
      "HTTP",
      "Response",
      "Code",
    ]);
    expect(convertLineToCase("XMLParserV2", "snake_case")).toBe("xml_parser_v2");
    expect(convertLineToCase("v2ApiEndpoint", "kebab-case")).toBe("v2-api-endpoint");
  });

  it("converts to all 9 case formats accurately", () => {
    const res = convertCaseText("user profile v2", "camelCase");
    expect(res.allFormats.camelCase).toBe("userProfileV2");
    expect(res.allFormats.PascalCase).toBe("UserProfileV2");
    expect(res.allFormats.snake_case).toBe("user_profile_v2");
    expect(res.allFormats["kebab-case"]).toBe("user-profile-v2");
    expect(res.allFormats.CONSTANT_CASE).toBe("USER_PROFILE_V2");
    expect(res.allFormats["Title Case"]).toBe("User Profile V2");
    expect(res.allFormats["Sentence case"]).toBe("User profile v2");
    expect(res.allFormats["dot.case"]).toBe("user.profile.v2");
    expect(res.allFormats.slug).toBe("user-profile-v2");
  });

  it("transliterates accented unicode into clean ASCII slugs", () => {
    expect(convertLineToCase("Café & Crème Brûlée: 2026!", "slug")).toBe(
      "cafe-creme-brulee-2026"
    );
    expect(convertLineToCase("Zürich Straße", "snake_case")).toBe("zürich_straße");
    expect(convertLineToCase("Zürich Straße", "slug")).toBe("zurich-strasse");
  });

  it("handles multi-line and large inputs", () => {
    const lines = Array.from({ length: 5000 }, (_, i) => `itemNumber${i}`).join("\n");
    const res = convertCaseText(lines, "kebab-case");
    expect(res.output.split("\n")).toHaveLength(5000);
    expect(res.output.startsWith("item-number0\nitem-number1")).toBe(true);
  });
});
