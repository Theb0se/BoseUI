export interface ParsedSemVer {
  raw: string;
  major: number;
  minor: number;
  patch: number;
  prerelease: (string | number)[];
  build: string[];
}

export type SemVerBumpType =
  | "major"
  | "minor"
  | "patch"
  | "premajor"
  | "preminor"
  | "prepatch"
  | "prerelease";

const SEMVER_REGEX =
  /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

export function parseSemVer(raw: string): ParsedSemVer {
  const trimmed = raw.trim();
  const match = trimmed.match(SEMVER_REGEX);
  if (!match) {
    throw new Error(
      `Invalid SemVer 2.0.0 string "${trimmed}". Expected MAJOR.MINOR.PATCH[-prerelease][+build] without leading zeroes.`
    );
  }
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  const prerelease = match[4]
    ? match[4].split(".").map((id) => (/^(0|[1-9]\d*)$/.test(id) ? Number(id) : id))
    : [];
  const build = match[5] ? match[5].split(".") : [];

  return { raw: trimmed, major, minor, patch, prerelease, build };
}

export function formatSemVer(v: ParsedSemVer): string {
  const pre = v.prerelease.length > 0 ? `-${v.prerelease.join(".")}` : "";
  const build = v.build.length > 0 ? `+${v.build.join(".")}` : "";
  return `${v.major}.${v.minor}.${v.patch}${pre}${build}`;
}

/**
 * SemVer 2.0.0 §11 precedence comparison. Build metadata is ignored.
 * Returns -1 if a < b, 0 if equal precedence, 1 if a > b.
 */
export function compareSemVer(aInput: string | ParsedSemVer, bInput: string | ParsedSemVer): -1 | 0 | 1 {
  const a = typeof aInput === "string" ? parseSemVer(aInput) : aInput;
  const b = typeof bInput === "string" ? parseSemVer(bInput) : bInput;

  if (a.major !== b.major) return a.major < b.major ? -1 : 1;
  if (a.minor !== b.minor) return a.minor < b.minor ? -1 : 1;
  if (a.patch !== b.patch) return a.patch < b.patch ? -1 : 1;

  // Normal version has higher precedence than pre-release (§11.3)
  const aPre = a.prerelease;
  const bPre = b.prerelease;
  if (aPre.length === 0 && bPre.length === 0) return 0;
  if (aPre.length === 0) return 1;
  if (bPre.length === 0) return -1;

  const len = Math.max(aPre.length, bPre.length);
  for (let i = 0; i < len; i++) {
    if (i >= aPre.length) return -1; // fewer fields = lower precedence (§11.4.4)
    if (i >= bPre.length) return 1;

    const ai = aPre[i];
    const bi = bPre[i];
    if (ai === bi) continue;

    const aNum = typeof ai === "number";
    const bNum = typeof bi === "number";
    // Numeric identifiers always have lower precedence than non-numeric (§11.4.3)
    if (aNum && !bNum) return -1;
    if (!aNum && bNum) return 1;
    if (aNum && bNum) return (ai as number) < (bi as number) ? -1 : 1;
    return String(ai) < String(bi) ? -1 : 1;
  }

  return 0;
}

export function bumpSemVer(
  raw: string,
  type: SemVerBumpType,
  preId = "alpha"
): string {
  const v = parseSemVer(raw);
  const cleanId = preId.trim().replace(/[^0-9a-zA-Z-]/g, "") || "alpha";

  switch (type) {
    case "major":
      if (v.minor === 0 && v.patch === 0 && v.prerelease.length > 0) {
        return `${v.major}.0.0`;
      }
      return `${v.major + 1}.0.0`;
    case "minor":
      if (v.patch === 0 && v.prerelease.length > 0) {
        return `${v.major}.${v.minor}.0`;
      }
      return `${v.major}.${v.minor + 1}.0`;
    case "patch":
      if (v.prerelease.length > 0) {
        return `${v.major}.${v.minor}.${v.patch}`;
      }
      return `${v.major}.${v.minor}.${v.patch + 1}`;
    case "premajor":
      return `${v.major + 1}.0.0-${cleanId}.0`;
    case "preminor":
      return `${v.major}.${v.minor + 1}.0-${cleanId}.0`;
    case "prepatch":
      return `${v.major}.${v.minor}.${v.patch + 1}-${cleanId}.0`;
    case "prerelease": {
      if (v.prerelease.length === 0) {
        return `${v.major}.${v.minor}.${v.patch + 1}-${cleanId}.0`;
      }
      const nextPre = [...v.prerelease];
      const lastIdx = nextPre.length - 1;
      if (typeof nextPre[lastIdx] === "number") {
        nextPre[lastIdx] = (nextPre[lastIdx] as number) + 1;
      } else {
        nextPre.push(0);
      }
      return `${v.major}.${v.minor}.${v.patch}-${nextPre.join(".")}`;
    }
  }
}

interface Comparator {
  op: ">=" | "<=" | ">" | "<" | "=";
  version: ParsedSemVer;
}

function parsePartialTuple(token: string): {
  major?: number;
  minor?: number;
  patch?: number;
  prerelease: (string | number)[];
} {
  let clean = token.trim().replace(/^v/i, "");
  let preStr = "";
  const buildIdx = clean.indexOf("+");
  if (buildIdx !== -1) clean = clean.slice(0, buildIdx);
  const dashIdx = clean.indexOf("-");
  if (dashIdx !== -1) {
    preStr = clean.slice(dashIdx + 1);
    clean = clean.slice(0, dashIdx);
  }
  const parts = clean.split(".");
  const parsePart = (p?: string) => {
    if (!p || p === "x" || p === "X" || p === "*") return undefined;
    if (!/^(0|[1-9]\d*)$/.test(p)) {
      throw new Error(`Invalid version token "${token}" in range.`);
    }
    return Number(p);
  };
  const major = parsePart(parts[0]);
  const minor = parsePart(parts[1]);
  const patch = parsePart(parts[2]);
  const prerelease = preStr
    ? preStr.split(".").map((id) => (/^(0|[1-9]\d*)$/.test(id) ? Number(id) : id))
    : [];
  return { major, minor, patch, prerelease };
}

function makeSemVer(
  major: number,
  minor: number,
  patch: number,
  prerelease: (string | number)[] = []
): ParsedSemVer {
  return {
    raw: `${major}.${minor}.${patch}`,
    major,
    minor,
    patch,
    prerelease,
    build: [],
  };
}

function expandComparatorToken(token: string): Comparator[] {
  const t = token.trim();
  if (!t || t === "*" || t.toLowerCase() === "x") {
    return [{ op: ">=", version: makeSemVer(0, 0, 0) }];
  }

  // Caret range ^
  if (t.startsWith("^")) {
    const p = parsePartialTuple(t.slice(1));
    if (p.major === undefined) return [{ op: ">=", version: makeSemVer(0, 0, 0) }];
    const min = makeSemVer(p.major, p.minor ?? 0, p.patch ?? 0, p.prerelease);
    let max: ParsedSemVer;
    if (p.major > 0) {
      max = makeSemVer(p.major + 1, 0, 0, [0]);
    } else if (p.minor !== undefined && p.minor > 0) {
      max = makeSemVer(0, p.minor + 1, 0, [0]);
    } else if (p.patch !== undefined) {
      max = makeSemVer(0, 0, p.patch + 1, [0]);
    } else if (p.minor === undefined) {
      max = makeSemVer(1, 0, 0, [0]);
    } else {
      max = makeSemVer(0, 1, 0, [0]);
    }
    return [
      { op: ">=", version: min },
      { op: "<", version: max },
    ];
  }

  // Tilde range ~
  if (t.startsWith("~")) {
    const p = parsePartialTuple(t.slice(1));
    if (p.major === undefined) return [{ op: ">=", version: makeSemVer(0, 0, 0) }];
    const min = makeSemVer(p.major, p.minor ?? 0, p.patch ?? 0, p.prerelease);
    const max =
      p.minor === undefined
        ? makeSemVer(p.major + 1, 0, 0, [0])
        : makeSemVer(p.major, p.minor + 1, 0, [0]);
    return [
      { op: ">=", version: min },
      { op: "<", version: max },
    ];
  }

  // Primitive operator >=, <=, >, <, =
  const opMatch = t.match(/^(>=|<=|>|<|=)(.+)$/);
  if (opMatch) {
    const op = opMatch[1] as Comparator["op"];
    const p = parsePartialTuple(opMatch[2]);
    if (p.major === undefined) return [{ op: ">=", version: makeSemVer(0, 0, 0) }];
    const isPartial = p.minor === undefined || p.patch === undefined;
    if (!isPartial) {
      return [{ op, version: makeSemVer(p.major, p.minor!, p.patch!, p.prerelease) }];
    }
    if (op === ">=") {
      return [{ op: ">=", version: makeSemVer(p.major, p.minor ?? 0, p.patch ?? 0) }];
    }
    if (op === "<") {
      return [{ op: "<", version: makeSemVer(p.major, p.minor ?? 0, p.patch ?? 0, [0]) }];
    }
    if (op === ">") {
      const next =
        p.minor === undefined
          ? makeSemVer(p.major + 1, 0, 0)
          : makeSemVer(p.major, p.minor + 1, 0);
      return [{ op: ">=", version: next }];
    }
    if (op === "<=") {
      const upper =
        p.minor === undefined
          ? makeSemVer(p.major + 1, 0, 0, [0])
          : makeSemVer(p.major, p.minor + 1, 0, [0]);
      return [{ op: "<", version: upper }];
    }
  }

  // Bare version or X-range (1, 1.2, 1.2.x, 1.2.3)
  const p = parsePartialTuple(t);
  if (p.major === undefined) return [{ op: ">=", version: makeSemVer(0, 0, 0) }];
  if (p.minor === undefined) {
    return [
      { op: ">=", version: makeSemVer(p.major, 0, 0) },
      { op: "<", version: makeSemVer(p.major + 1, 0, 0, [0]) },
    ];
  }
  if (p.patch === undefined) {
    return [
      { op: ">=", version: makeSemVer(p.major, p.minor, 0) },
      { op: "<", version: makeSemVer(p.major, p.minor + 1, 0, [0]) },
    ];
  }
  return [{ op: "=", version: makeSemVer(p.major, p.minor, p.patch, p.prerelease) }];
}

function parseComparatorSet(setStr: string): Comparator[] {
  // Handle hyphen range: A - B
  const hyphenMatch = setStr.trim().match(/^(\S+)\s+-\s+(\S+)$/);
  if (hyphenMatch) {
    const low = parsePartialTuple(hyphenMatch[1]);
    const high = parsePartialTuple(hyphenMatch[2]);
    const comps: Comparator[] = [];
    if (low.major !== undefined) {
      comps.push({
        op: ">=",
        version: makeSemVer(low.major, low.minor ?? 0, low.patch ?? 0, low.prerelease),
      });
    }
    if (high.major !== undefined) {
      if (high.minor === undefined) {
        comps.push({ op: "<", version: makeSemVer(high.major + 1, 0, 0, [0]) });
      } else if (high.patch === undefined) {
        comps.push({ op: "<", version: makeSemVer(high.major, high.minor + 1, 0, [0]) });
      } else {
        comps.push({
          op: "<=",
          version: makeSemVer(high.major, high.minor, high.patch, high.prerelease),
        });
      }
    }
    return comps;
  }

  // Normalize spaces between operator and version (e.g. ">= 1.2.3" -> ">=1.2.3")
  const normalized = setStr.trim().replace(/(>=|<=|>|<|=|\^|~)\s+/g, "$1");
  const tokens = normalized.split(/\s+/).filter(Boolean);
  const all: Comparator[] = [];
  for (const tok of tokens) {
    all.push(...expandComparatorToken(tok));
  }
  return all;
}

function satisfiesSet(version: ParsedSemVer, comps: Comparator[]): boolean {
  for (const c of comps) {
    const cmp = compareSemVer(version, c.version);
    if (c.op === "=" && cmp !== 0) return false;
    if (c.op === ">" && cmp <= 0) return false;
    if (c.op === ">=" && cmp < 0) return false;
    if (c.op === "<" && cmp >= 0) return false;
    if (c.op === "<=" && cmp > 0) return false;
  }

  // npm rule: prerelease versions only match a set if at least one comparator in the set
  // shares the exact [major, minor, patch] tuple and has a prerelease tag.
  if (version.prerelease.length > 0) {
    const allowed = comps.some(
      (c) =>
        c.version.prerelease.length > 0 &&
        c.version.major === version.major &&
        c.version.minor === version.minor &&
        c.version.patch === version.patch
    );
    if (!allowed) return false;
  }
  return true;
}

export function satisfiesSemVerRange(versionRaw: string, rangeRaw: string): boolean {
  const version = parseSemVer(versionRaw);
  const orSets = rangeRaw
    .split("||")
    .map((s) => s.trim())
    .filter(Boolean);
  if (orSets.length === 0) return true;
  return orSets.some((setStr) => satisfiesSet(version, parseComparatorSet(setStr)));
}

export function explainSemVerRange(rangeRaw: string): string {
  const trimmed = rangeRaw.trim();
  if (!trimmed || trimmed === "*") return "Matches any stable version >= 0.0.0.";
  const orParts = trimmed.split("||").map((s) => s.trim()).filter(Boolean);
  const explainedParts = orParts.map((part) => {
    const comps = parseComparatorSet(part);
    if (comps.length === 2 && comps[0].op === ">=" && comps[1].op === "<") {
      return `>= ${formatSemVer(comps[0].version)} and < ${comps[1].version.major}.${comps[1].version.minor}.${comps[1].version.patch}`;
    }
    return comps.map((c) => `${c.op} ${formatSemVer(c.version)}`).join(" and ");
  });
  return `Matches versions satisfying: ${explainedParts.join(" OR ")}.`;
}
