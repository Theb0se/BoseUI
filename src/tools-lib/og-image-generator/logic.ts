export type OgAspectRatio = "1200x630" | "1200x1200";
export type OgBackgroundStyle = "solid" | "grid" | "dots" | "image";
export type OgTemplateId = "editorial" | "spec-sheet" | "terminal" | "split";
export type OgThemeMode = "dark" | "light";
export type OgAlignment = "left" | "center";

export interface OgImageConfig {
  title: string;
  subtitle: string;
  authorLine: string;
  aspect: OgAspectRatio;
  background: OgBackgroundStyle;
  template: OgTemplateId;
  theme: OgThemeMode;
  fontSize: number;
  alignment: OgAlignment;
  imageUrl?: string;
}

export const OG_TEMPLATES: Array<{ id: OgTemplateId; label: string }> = [
  { id: "spec-sheet", label: "Spec Sheet" },
  { id: "editorial", label: "Editorial" },
  { id: "terminal", label: "Terminal" },
  { id: "split", label: "Split Frame" },
];

export function getOgDimensions(aspect: OgAspectRatio): {
  width: number;
  height: number;
} {
  return aspect === "1200x1200"
    ? { width: 1200, height: 1200 }
    : { width: 1200, height: 630 };
}

/**
 * Pure greedy word-wrapper with maxLines ellipsis truncation,
 * parameterized by a string-measurement callback so it runs identically
 * in Canvas 2D and Vitest unit tests.
 */
export function wrapTextLines(
  text: string,
  maxWidth: number,
  maxLines: number,
  measureWidth: (candidate: string) => number
): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean || maxWidth <= 0 || maxLines <= 0) return [];

  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const next = current ? `${current} ${word}` : word;
    if (measureWidth(next) <= maxWidth) {
      current = next;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length === maxLines) {
          // Truncate the last collected line with an ellipsis if words remain
          let truncated = lines[maxLines - 1];
          while (truncated.length > 1 && measureWidth(`${truncated}…`) > maxWidth) {
            truncated = truncated.slice(0, -1).trimEnd();
          }
          lines[maxLines - 1] = `${truncated}…`;
          return lines;
        }
        current = word;
      } else {
        // Single long token exceeds maxWidth: slice characters
        let chunk = word;
        while (chunk.length > 1 && measureWidth(`${chunk}…`) > maxWidth) {
          chunk = chunk.slice(0, -1);
        }
        lines.push(`${chunk}…`);
        if (lines.length === maxLines) return lines;
        current = "";
      }
    }
  }

  if (current) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function buildOgMetaTags(config: {
  title: string;
  subtitle: string;
  aspect: OgAspectRatio;
  imagePath?: string;
}): string {
  const { width, height } = getOgDimensions(config.aspect);
  const safeTitle = escapeHtmlAttr(config.title.trim() || "Untitled Page");
  const safeDesc = escapeHtmlAttr(config.subtitle.trim() || "");
  const img = escapeHtmlAttr(config.imagePath || "/og-image.png");

  return [
    `<meta property="og:title" content="${safeTitle}" />`,
    ...(safeDesc ? [`<meta property="og:description" content="${safeDesc}" />`] : []),
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="${width}" />`,
    `<meta property="og:image:height" content="${height}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    ...(safeDesc ? [`<meta name="twitter:description" content="${safeDesc}" />`] : []),
    `<meta name="twitter:image" content="${img}" />`,
  ].join("\n");
}
