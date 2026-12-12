export interface ChmodScopeBits {
  read: boolean;
  write: boolean;
  execute: boolean;
}

export interface ChmodState {
  owner: ChmodScopeBits;
  group: ChmodScopeBits;
  others: ChmodScopeBits;
  setuid: boolean;
  setgid: boolean;
  sticky: boolean;
}

export interface ChmodPreset {
  octal: string;
  symbolic: string;
  label: string;
  explanation: string;
}

export const CHMOD_PRESETS: ChmodPreset[] = [
  {
    octal: "644",
    symbolic: "rw-r--r--",
    label: "644 (Default Files)",
    explanation: "Owner can read and write; group and others can read only. Standard for HTML, config, and source files.",
  },
  {
    octal: "755",
    symbolic: "rwxr-xr-x",
    label: "755 (Executables & Directories)",
    explanation: "Owner has full access; group and others can read and execute/enter directory. Standard for scripts and folders.",
  },
  {
    octal: "600",
    symbolic: "rw-------",
    label: "600 (Private Keys & Secrets)",
    explanation: "Only the owner can read and write; group and others have zero access. Required for SSH private keys (~/.ssh/id_ed25519).",
  },
  {
    octal: "700",
    symbolic: "rwx------",
    label: "700 (Private Directories)",
    explanation: "Only the owner can read, write, and enter. Standard for ~/.ssh and personal script folders.",
  },
  {
    octal: "1777",
    symbolic: "rwxrwxrwt",
    label: "1777 (Shared Sticky Temp)",
    explanation: "Everyone can read, write, and execute, but the sticky bit prevents users from deleting files they do not own (like /tmp).",
  },
];

function scopeToDigit(bits: ChmodScopeBits): number {
  return (bits.read ? 4 : 0) + (bits.write ? 2 : 0) + (bits.execute ? 1 : 0);
}

function digitToScope(digit: number): ChmodScopeBits {
  return {
    read: (digit & 4) !== 0,
    write: (digit & 2) !== 0,
    execute: (digit & 1) !== 0,
  };
}

export function chmodStateToOctal(state: ChmodState, forceFourDigits = false): string {
  const special =
    (state.setuid ? 4 : 0) + (state.setgid ? 2 : 0) + (state.sticky ? 1 : 0);
  const o = scopeToDigit(state.owner);
  const g = scopeToDigit(state.group);
  const t = scopeToDigit(state.others);
  if (special > 0 || forceFourDigits) {
    return `${special}${o}${g}${t}`;
  }
  return `${o}${g}${t}`;
}

export function chmodStateToSymbolic(state: ChmodState): string {
  const execChar = (exec: boolean, special: boolean, low: string, high: string) => {
    if (special) return exec ? low : high;
    return exec ? "x" : "-";
  };

  const ownerStr =
    (state.owner.read ? "r" : "-") +
    (state.owner.write ? "w" : "-") +
    execChar(state.owner.execute, state.setuid, "s", "S");

  const groupStr =
    (state.group.read ? "r" : "-") +
    (state.group.write ? "w" : "-") +
    execChar(state.group.execute, state.setgid, "s", "S");

  const othersStr =
    (state.others.read ? "r" : "-") +
    (state.others.write ? "w" : "-") +
    execChar(state.others.execute, state.sticky, "t", "T");

  return `${ownerStr}${groupStr}${othersStr}`;
}

export function parseOctalChmod(raw: string): ChmodState {
  const clean = raw.trim();
  if (!/^[0-7]{3,4}$/.test(clean)) {
    throw new Error("Octal chmod must be 3 or 4 digits from 0 to 7 (e.g. 755 or 4755).");
  }
  const padded = clean.length === 3 ? `0${clean}` : clean;
  const special = Number.parseInt(padded[0], 10);
  const owner = Number.parseInt(padded[1], 10);
  const group = Number.parseInt(padded[2], 10);
  const others = Number.parseInt(padded[3], 10);

  return {
    setuid: (special & 4) !== 0,
    setgid: (special & 2) !== 0,
    sticky: (special & 1) !== 0,
    owner: digitToScope(owner),
    group: digitToScope(group),
    others: digitToScope(others),
  };
}

export function parseSymbolicChmod(raw: string): ChmodState {
  let clean = raw.trim();
  // Allow optional leading file type char (-, d, l, etc.) from ls -l
  if (clean.length === 10 && /^[-dlcbps]/i.test(clean[0])) {
    clean = clean.slice(1);
  }
  if (clean.length !== 9) {
    throw new Error(
      "Symbolic chmod must be 9 characters (e.g. rwxr-xr-x) or 10 with leading file type (-rwxr-xr-x)."
    );
  }

  const [or, ow, ox, gr, gw, gx, tr, tw, tx] = clean.split("");
  if (!["r", "-"].includes(or) || !["w", "-"].includes(ow) || !["x", "-", "s", "S"].includes(ox)) {
    throw new Error("Invalid owner permission characters in symbolic string.");
  }
  if (!["r", "-"].includes(gr) || !["w", "-"].includes(gw) || !["x", "-", "s", "S"].includes(gx)) {
    throw new Error("Invalid group permission characters in symbolic string.");
  }
  if (!["r", "-"].includes(tr) || !["w", "-"].includes(tw) || !["x", "-", "t", "T"].includes(tx)) {
    throw new Error("Invalid others permission characters in symbolic string.");
  }

  return {
    owner: { read: or === "r", write: ow === "w", execute: ox === "x" || ox === "s" },
    group: { read: gr === "r", write: gw === "w", execute: gx === "x" || gx === "s" },
    others: { read: tr === "r", write: tw === "w", execute: tx === "x" || tx === "t" },
    setuid: ox === "s" || ox === "S",
    setgid: gx === "s" || gx === "S",
    sticky: tx === "t" || tx === "T",
  };
}

export function computeUmaskDefaults(umaskRaw: string): {
  ok: boolean;
  umaskOctal?: string;
  fileOctal?: string;
  fileSymbolic?: string;
  dirOctal?: string;
  dirSymbolic?: string;
  error?: string;
} {
  const clean = umaskRaw.trim();
  if (!/^[0-7]{3,4}$/.test(clean)) {
    return {
      ok: false,
      error: "Umask must be 3 or 4 octal digits from 0 to 7 (e.g. 022 or 0027).",
    };
  }
  const maskVal = Number.parseInt(clean.slice(-3), 8);
  const fileVal = 0o666 & ~maskVal;
  const dirVal = 0o777 & ~maskVal;

  const fileOctal = fileVal.toString(8).padStart(3, "0");
  const dirOctal = dirVal.toString(8).padStart(3, "0");

  return {
    ok: true,
    umaskOctal: clean.padStart(4, "0"),
    fileOctal,
    fileSymbolic: chmodStateToSymbolic(parseOctalChmod(fileOctal)),
    dirOctal,
    dirSymbolic: chmodStateToSymbolic(parseOctalChmod(dirOctal)),
  };
}
