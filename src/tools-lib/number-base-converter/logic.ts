export type GroupingMode = "none" | "4bit" | "byte";

export interface TwosComplementRow {
  bits: 8 | 16 | 32 | 64;
  inSignedRange: boolean;
  inUnsignedRange: boolean;
  binary: string;
  hex: string;
}

export interface BaseConvertOptions {
  sourceBase: number;
  customTargetBase: number;
  grouping: GroupingMode;
  includePrefix: boolean;
}

export interface BaseConvertResult {
  ok: boolean;
  value?: bigint;
  binary: string;
  octal: string;
  decimal: string;
  hex: string;
  custom: string;
  twosComplement: TwosComplementRow[];
  output: string;
  error?: string;
  durationMs: number;
}

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

export function parseBigIntInBase(raw: string, base: number): bigint {
  if (!Number.isInteger(base) || base < 2 || base > 36) {
    throw new Error(`Base must be an integer between 2 and 36 (received ${base}).`);
  }

  let clean = raw.trim().replace(/[\s_]/g, "");
  if (!clean) {
    throw new Error("Input is empty.");
  }

  let negative = false;
  if (clean.startsWith("-")) {
    negative = true;
    clean = clean.slice(1);
  } else if (clean.startsWith("+")) {
    clean = clean.slice(1);
  }

  // Strip matching base prefixes (0b, 0o, 0x)
  if (base === 2 && /^0b/i.test(clean)) clean = clean.slice(2);
  else if (base === 8 && /^0o/i.test(clean)) clean = clean.slice(2);
  else if (base === 16 && /^0x/i.test(clean)) clean = clean.slice(2);

  if (!clean) {
    throw new Error("No digits found after sign or prefix.");
  }

  const lower = clean.toLowerCase();
  const baseBig = BigInt(base);
  let acc = BigInt(0);

  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i];
    const digit = DIGITS.indexOf(ch);
    if (digit === -1 || digit >= base) {
      throw new Error(
        `Invalid digit "${raw.trim()[i] ?? ch}" for base ${base}. Allowed digits: ${DIGITS.slice(0, base).toUpperCase()}.`
      );
    }
    acc = acc * baseBig + BigInt(digit);
  }

  return negative ? -acc : acc;
}

export function groupDigits(
  digits: string,
  groupSize: number,
  padToGroup = false
): string {
  if (groupSize <= 0 || !digits) return digits;
  let padded = digits;
  if (padToGroup && padded.length % groupSize !== 0) {
    padded = padded.padStart(
      padded.length + (groupSize - (padded.length % groupSize)),
      "0"
    );
  }
  const chunks: string[] = [];
  for (let i = padded.length; i > 0; i -= groupSize) {
    chunks.unshift(padded.slice(Math.max(0, i - groupSize), i));
  }
  return chunks.join(" ");
}

export function formatBigIntInBase(
  value: bigint,
  base: number,
  options: { grouping: GroupingMode; includePrefix: boolean; uppercase?: boolean }
): string {
  const isNeg = value < BigInt(0);
  const abs = isNeg ? -value : value;
  let raw = abs.toString(base);
  if (options.uppercase && base > 10) {
    raw = raw.toUpperCase();
  }

  if (options.grouping !== "none") {
    if (base === 2) {
      const size = options.grouping === "byte" ? 8 : 4;
      raw = groupDigits(raw, size, true);
    } else if (base === 16) {
      const size = options.grouping === "byte" ? 2 : 4;
      raw = groupDigits(raw, size, options.grouping === "byte");
    } else if (base === 10 && options.grouping === "4bit") {
      raw = groupDigits(raw, 3, false);
    }
  }

  let prefix = "";
  if (options.includePrefix) {
    if (base === 2) prefix = "0b";
    else if (base === 8) prefix = "0o";
    else if (base === 16) prefix = "0x";
  }

  return `${isNeg ? "-" : ""}${prefix}${raw}`;
}

export function computeTwosComplement(value: bigint): TwosComplementRow[] {
  const widths: (8 | 16 | 32 | 64)[] = [8, 16, 32, 64];
  return widths.map((bits) => {
    const bitWidth = BigInt(bits);
    const mod = BigInt(1) << bitWidth;
    const minSigned = -(BigInt(1) << (bitWidth - BigInt(1)));
    const maxSigned = (BigInt(1) << (bitWidth - BigInt(1))) - BigInt(1);
    const maxUnsigned = mod - BigInt(1);

    const inSignedRange = value >= minSigned && value <= maxSigned;
    const inUnsignedRange = value >= BigInt(0) && value <= maxUnsigned;

    if (!inSignedRange && !inUnsignedRange) {
      return {
        bits,
        inSignedRange: false,
        inUnsignedRange: false,
        binary: "Out of range",
        hex: "Out of range",
      };
    }

    const masked = ((value % mod) + mod) % mod;
    const bin = masked.toString(2).padStart(bits, "0");
    const hex = masked
      .toString(16)
      .toUpperCase()
      .padStart(bits / 4, "0");

    return {
      bits,
      inSignedRange,
      inUnsignedRange,
      binary: groupDigits(bin, 4, false),
      hex: `0x${hex}`,
    };
  });
}

export function convertNumberBase(
  input: string,
  options: BaseConvertOptions
): BaseConvertResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!input.trim()) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      binary: "",
      octal: "",
      decimal: "",
      hex: "",
      custom: "",
      twosComplement: [],
      output: "",
      durationMs: Math.max(0, end - start),
    };
  }

  try {
    const val = parseBigIntInBase(input, options.sourceBase);
    const targetBase = Math.min(36, Math.max(2, Math.floor(options.customTargetBase)));

    const binary = formatBigIntInBase(val, 2, {
      grouping: options.grouping,
      includePrefix: options.includePrefix,
    });
    const octal = formatBigIntInBase(val, 8, {
      grouping: options.grouping,
      includePrefix: options.includePrefix,
    });
    const decimal = formatBigIntInBase(val, 10, {
      grouping: options.grouping,
      includePrefix: false,
    });
    const hex = formatBigIntInBase(val, 16, {
      grouping: options.grouping,
      includePrefix: options.includePrefix,
      uppercase: true,
    });
    const custom = formatBigIntInBase(val, targetBase, {
      grouping: options.grouping,
      includePrefix: options.includePrefix,
      uppercase: true,
    });
    const twosComplement = computeTwosComplement(val);

    const output = [
      `Binary (2):   ${binary}`,
      `Octal (8):    ${octal}`,
      `Decimal (10): ${decimal}`,
      `Hex (16):     ${hex}`,
      `Base ${targetBase}:`.padEnd(14, " ") + custom,
    ].join("\n");

    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: true,
      value: val,
      binary,
      octal,
      decimal,
      hex,
      custom,
      twosComplement,
      output,
      durationMs: Math.max(0, end - start),
    };
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      binary: "",
      octal: "",
      decimal: "",
      hex: "",
      custom: "",
      twosComplement: [],
      output: "",
      error: err instanceof Error ? err.message : "Invalid number for selected base.",
      durationMs: Math.max(0, end - start),
    };
  }
}
