export type UnitDirection = "px-to-rem" | "rem-to-px";
export type RelativeUnit = "rem" | "em";

export interface PxRemOptions {
  direction: UnitDirection;
  targetUnit: RelativeUnit;
  rootSize: number;
  parentSize: number;
  skipOnePx: boolean;
  precision: number;
}

export interface PxRemResult {
  ok: boolean;
  output: string;
  replacementsCount: number;
  error?: string;
  durationMs: number;
}

export function formatCssNumber(value: number, precision = 4): string {
  if (Math.abs(value) < 1e-9) return "0";
  const rounded = Number(value.toFixed(precision));
  return String(rounded);
}

export function convertPxRemCss(
  input: string,
  options: PxRemOptions
): PxRemResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!input.trim()) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      output: "",
      replacementsCount: 0,
      durationMs: Math.max(0, end - start),
    };
  }

  const baseSize =
    options.targetUnit === "em" ? options.parentSize : options.rootSize;

  if (!Number.isFinite(baseSize) || baseSize <= 0) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      output: "",
      replacementsCount: 0,
      error: "Base font size must be a positive number greater than 0.",
      durationMs: Math.max(0, end - start),
    };
  }

  let replacementsCount = 0;

  // Handle bare numeric input (e.g. "24" -> "1.5rem" or "1.5" -> "24px")
  if (/^-?\d*\.?\d+$/.test(input.trim())) {
    const num = Number(input.trim());
    replacementsCount = 1;
    const output =
      options.direction === "px-to-rem"
        ? `${formatCssNumber(num / baseSize, options.precision)}${options.targetUnit}`
        : `${formatCssNumber(num * baseSize, options.precision)}px`;
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      output,
      replacementsCount,
      durationMs: Math.max(0, end - start),
    };
  }

  let output = "";
  if (options.direction === "px-to-rem") {
    output = input.replace(
      /(?<![\w.-])(-?\d*\.?\d+)px\b/gi,
      (full, numStr: string) => {
        const px = Number(numStr);
        if (!Number.isFinite(px)) return full;
        if (options.skipOnePx && Math.abs(px) === 1) return full;
        if (px === 0) return "0";
        replacementsCount += 1;
        return `${formatCssNumber(px / baseSize, options.precision)}${options.targetUnit}`;
      }
    );
  } else {
    output = input.replace(
      /(?<![\w.-])(-?\d*\.?\d+)(rem|em)\b/gi,
      (full, numStr: string) => {
        const val = Number(numStr);
        if (!Number.isFinite(val)) return full;
        if (val === 0) return "0px";
        replacementsCount += 1;
        return `${formatCssNumber(val * baseSize, options.precision)}px`;
      }
    );
  }

  const end = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    ok: true,
    output,
    replacementsCount,
    durationMs: Math.max(0, end - start),
  };
}

export const PX_SCALE_REFERENCE = [4, 8, 10, 12, 14, 16, 18, 20, 24, 32, 48, 64];
