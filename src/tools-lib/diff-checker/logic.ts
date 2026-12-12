export type DiffMode = "text" | "json";
export type DiffGranularity = "line" | "word" | "char";
export type DiffViewMode = "side-by-side" | "inline" | "unified";

export interface DiffOptions {
  mode: DiffMode;
  granularity: DiffGranularity;
  ignoreWhitespace: boolean;
  ignoreCase: boolean;
  contextLines: number;
}

export interface DiffOp {
  type: "equal" | "add" | "remove";
  value: string;
  oldIndex?: number;
  newIndex?: number;
}

export interface SideBySideRow {
  leftNum?: number;
  rightNum?: number;
  leftText: string;
  rightText: string;
  kind: "equal" | "modify" | "add" | "remove";
}

export interface DiffResult {
  ok: boolean;
  ops: DiffOp[];
  sideBySide: SideBySideRow[];
  unifiedDiff: string;
  additions: number;
  deletions: number;
  unchanged: number;
  changeIndices: number[];
  error?: string;
  durationMs: number;
}

/**
 * Linear-space Myers diff (O(N+M) memory, exact shortest edit script).
 * Finds the middle snake and recursively splits the edit graph.
 */
export function myersDiff<T>(
  a: T[],
  b: T[],
  equals: (x: T, y: T) => boolean = (x, y) => x === y
): Array<{ type: "equal" | "add" | "remove"; value: T }> {
  const n = a.length;
  const m = b.length;

  function findMiddleSnake(
    aStart: number,
    aEnd: number,
    bStart: number,
    bEnd: number
  ): { x: number; y: number; u: number; v: number } {
    const N = aEnd - aStart;
    const M = bEnd - bStart;
    const delta = N - M;
    const odd = (delta & 1) !== 0;
    const max = Math.ceil((N + M) / 2);
    const offset = max + 1;
    const size = 2 * offset + 1;
    const vf = new Int32Array(size).fill(-1);
    const vb = new Int32Array(size).fill(-1);
    vf[offset + 1] = 0;
    vb[offset + 1] = 0;

    for (let d = 0; d <= max; d++) {
      // Forward pass
      for (let k = -d; k <= d; k += 2) {
        const idx = k + offset;
        let x: number;
        if (k === -d || (k !== d && vf[idx - 1] < vf[idx + 1])) {
          x = vf[idx + 1];
        } else {
          x = vf[idx - 1] + 1;
        }
        let y = x - k;
        const x0 = x;
        const y0 = y;
        while (x < N && y < M && equals(a[aStart + x], b[bStart + y])) {
          x++;
          y++;
        }
        vf[idx] = x;

        if (odd && k >= delta - (d - 1) && k <= delta + (d - 1)) {
          const revK = delta - k;
          const revIdx = revK + offset;
          if (vb[revIdx] !== -1 && vf[idx] + vb[revIdx] >= N) {
            return {
              x: aStart + x0,
              y: bStart + y0,
              u: aStart + x,
              v: bStart + y,
            };
          }
        }
      }

      // Backward pass
      for (let k = -d; k <= d; k += 2) {
        const idx = k + offset;
        let rx: number;
        if (k === -d || (k !== d && vb[idx - 1] < vb[idx + 1])) {
          rx = vb[idx + 1];
        } else {
          rx = vb[idx - 1] + 1;
        }
        let ry = rx - k;
        const u0 = N - rx;
        const v0 = M - ry;
        while (rx < N && ry < M && equals(a[aEnd - 1 - rx], b[bEnd - 1 - ry])) {
          rx++;
          ry++;
        }
        vb[idx] = rx;

        if (!odd && k >= delta - d && k <= delta + d) {
          const fwdK = delta - k;
          const fwdIdx = fwdK + offset;
          if (vf[fwdIdx] !== -1 && vf[fwdIdx] + vb[idx] >= N) {
            return {
              x: aStart + (N - rx),
              y: bStart + (M - ry),
              u: aStart + u0,
              v: bStart + v0,
            };
          }
        }
      }
    }

    return { x: aStart, y: bStart, u: aStart, v: bStart };
  }

  const out: Array<{ type: "equal" | "add" | "remove"; value: T }> = [];

  function recurse(aStart: number, aEnd: number, bStart: number, bEnd: number) {
    // Trim common prefix & suffix quickly
    while (aStart < aEnd && bStart < bEnd && equals(a[aStart], b[bStart])) {
      out.push({ type: "equal", value: a[aStart] });
      aStart++;
      bStart++;
    }
    const suffix: T[] = [];
    while (aEnd > aStart && bEnd > bStart && equals(a[aEnd - 1], b[bEnd - 1])) {
      suffix.push(a[aEnd - 1]);
      aEnd--;
      bEnd--;
    }

    if (aStart === aEnd) {
      for (let j = bStart; j < bEnd; j++) {
        out.push({ type: "add", value: b[j] });
      }
    } else if (bStart === bEnd) {
      for (let i = aStart; i < aEnd; i++) {
        out.push({ type: "remove", value: a[i] });
      }
    } else {
      const snake = findMiddleSnake(aStart, aEnd, bStart, bEnd);
      recurse(aStart, snake.x, bStart, snake.y);
      for (let i = snake.x; i < snake.u; i++) {
        out.push({ type: "equal", value: a[i] });
      }
      recurse(snake.u, aEnd, snake.v, bEnd);
    }

    for (let k = suffix.length - 1; k >= 0; k--) {
      out.push({ type: "equal", value: suffix[k] });
    }
  }

  recurse(0, n, 0, m);
  return out;
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    const rec = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(rec).sort((a, b) => a.localeCompare(b))) {
      sorted[k] = sortKeysDeep(rec[k]);
    }
    return sorted;
  }
  return value;
}

function splitTokens(text: string, granularity: DiffGranularity): string[] {
  if (!text) return [];
  if (granularity === "char") return Array.from(text);
  if (granularity === "word") return text.match(/\S+|\s+/g) ?? [];
  return text.split(/\r\n|\r|\n/);
}

function normalizeForCompare(
  token: string,
  ignoreWhitespace: boolean,
  ignoreCase: boolean
): string {
  let out = token;
  if (ignoreWhitespace) out = out.replace(/\s+/g, " ").trim();
  if (ignoreCase) out = out.toLowerCase();
  return out;
}

function buildSideBySide(ops: DiffOp[]): {
  rows: SideBySideRow[];
  changeIndices: number[];
} {
  const rows: SideBySideRow[] = [];
  const changeIndices: number[] = [];
  let i = 0;

  while (i < ops.length) {
    const cur = ops[i];
    if (cur.type === "equal") {
      rows.push({
        leftNum: (cur.oldIndex ?? 0) + 1,
        rightNum: (cur.newIndex ?? 0) + 1,
        leftText: cur.value,
        rightText: cur.value,
        kind: "equal",
      });
      i++;
      continue;
    }

    const removes: DiffOp[] = [];
    const adds: DiffOp[] = [];
    while (i < ops.length && ops[i].type !== "equal") {
      if (ops[i].type === "remove") removes.push(ops[i]);
      else adds.push(ops[i]);
      i++;
    }

    changeIndices.push(rows.length);
    const maxLen = Math.max(removes.length, adds.length);
    for (let k = 0; k < maxLen; k++) {
      const rem = removes[k];
      const add = adds[k];
      rows.push({
        leftNum: rem ? (rem.oldIndex ?? 0) + 1 : undefined,
        rightNum: add ? (add.newIndex ?? 0) + 1 : undefined,
        leftText: rem?.value ?? "",
        rightText: add?.value ?? "",
        kind: rem && add ? "modify" : rem ? "remove" : "add",
      });
    }
  }

  return { rows, changeIndices };
}

function buildUnifiedDiff(ops: DiffOp[], contextLines: number): string {
  const ctx = Math.max(0, Math.floor(contextLines));
  const hunks: string[] = [];
  const changedPositions: number[] = [];
  for (let i = 0; i < ops.length; i++) {
    if (ops[i].type !== "equal") changedPositions.push(i);
  }
  if (changedPositions.length === 0) return "";

  const ranges: Array<[number, number]> = [];
  for (const pos of changedPositions) {
    const start = Math.max(0, pos - ctx);
    const end = Math.min(ops.length - 1, pos + ctx);
    if (ranges.length === 0 || start > ranges[ranges.length - 1][1] + 1) {
      ranges.push([start, end]);
    } else {
      ranges[ranges.length - 1][1] = Math.max(ranges[ranges.length - 1][1], end);
    }
  }

  hunks.push("--- original", "+++ modified");
  for (const [start, end] of ranges) {
    let oldStart = 1;
    let newStart = 1;
    for (let i = 0; i < start; i++) {
      if (ops[i].type !== "add") oldStart++;
      if (ops[i].type !== "remove") newStart++;
    }
    let oldCount = 0;
    let newCount = 0;
    const body: string[] = [];
    for (let i = start; i <= end; i++) {
      const op = ops[i];
      if (op.type === "equal") {
        oldCount++;
        newCount++;
        body.push(` ${op.value}`);
      } else if (op.type === "remove") {
        oldCount++;
        body.push(`-${op.value}`);
      } else {
        newCount++;
        body.push(`+${op.value}`);
      }
    }
    hunks.push(`@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`, ...body);
  }

  return hunks.join("\n");
}

export function computeDiff(
  leftInput: string,
  rightInput: string,
  options: DiffOptions
): DiffResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();

  let aText = leftInput;
  let bText = rightInput;
  let effectiveGranularity = options.granularity;

  if (options.mode === "json") {
    try {
      const parsedLeft = leftInput.trim() ? sortKeysDeep(JSON.parse(leftInput)) : "";
      const parsedRight = rightInput.trim() ? sortKeysDeep(JSON.parse(rightInput)) : "";
      aText = leftInput.trim() ? JSON.stringify(parsedLeft, null, 2) : "";
      bText = rightInput.trim() ? JSON.stringify(parsedRight, null, 2) : "";
      effectiveGranularity = "line";
    } catch (err) {
      const end = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ok: false,
        ops: [],
        sideBySide: [],
        unifiedDiff: "",
        additions: 0,
        deletions: 0,
        unchanged: 0,
        changeIndices: [],
        error:
          err instanceof Error
            ? `JSON parse error: ${err.message}`
            : "Both inputs must be valid JSON in JSON diff mode.",
        durationMs: Math.max(0, end - start),
      };
    }
  }

  const leftTokens = splitTokens(aText, effectiveGranularity);
  const rightTokens = splitTokens(bText, effectiveGranularity);

  const rawOps = myersDiff(leftTokens, rightTokens, (x, y) =>
    normalizeForCompare(x, options.ignoreWhitespace, options.ignoreCase) ===
    normalizeForCompare(y, options.ignoreWhitespace, options.ignoreCase)
  );

  let oldIdx = 0;
  let newIdx = 0;
  let additions = 0;
  let deletions = 0;
  let unchanged = 0;

  const ops: DiffOp[] = rawOps.map((op) => {
    if (op.type === "equal") {
      unchanged++;
      return {
        type: "equal",
        value: op.value,
        oldIndex: oldIdx++,
        newIndex: newIdx++,
      };
    }
    if (op.type === "remove") {
      deletions++;
      return {
        type: "remove",
        value: op.value,
        oldIndex: oldIdx++,
      };
    }
    additions++;
    return {
      type: "add",
      value: op.value,
      newIndex: newIdx++,
    };
  });

  const { rows: sideBySide, changeIndices } =
    effectiveGranularity === "line"
      ? buildSideBySide(ops)
      : { rows: [], changeIndices: [] };
  const unifiedDiff =
    effectiveGranularity === "line"
      ? buildUnifiedDiff(ops, options.contextLines)
      : "";

  const end = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    ok: true,
    ops,
    sideBySide,
    unifiedDiff,
    additions,
    deletions,
    unchanged,
    changeIndices,
    durationMs: Math.max(0, end - start),
  };
}
