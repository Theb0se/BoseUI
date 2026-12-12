export type TsDeclarationKind = "interface" | "type";

export interface JsonToTsOptions {
  rootName: string;
  declarationKind: TsDeclarationKind;
  useExport: boolean;
  readonlyProps: boolean;
  allOptional: boolean;
}

export interface JsonToTsResult {
  ok: boolean;
  output: string;
  arrayShapeDiffers: boolean;
  error?: string;
  durationMs: number;
}

type InferredType =
  | { kind: "primitive"; name: "string" | "number" | "boolean" | "null" | "unknown" }
  | { kind: "array"; element: InferredType }
  | { kind: "union"; members: InferredType[] }
  | { kind: "object"; name: string; fields: Map<string, { type: InferredType; optional: boolean }> };

const VALID_IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

export function sanitizeRootName(raw: string): string {
  const cleaned = raw.trim().replace(/[^A-Za-z0-9_$]/g, "");
  if (!cleaned) return "RootObject";
  const pascal = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return /^[A-Za-z_$]/.test(pascal) ? pascal : `Type${pascal}`;
}

export function toPascalCaseTypeName(key: string): string {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .match(/[A-Za-z0-9]+/g);
  if (!words || words.length === 0) return "Item";
  const joined = words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
  return /^[A-Za-z_$]/.test(joined) ? joined : `T${joined}`;
}

export function formatPropertyKey(key: string): string {
  return VALID_IDENT_RE.test(key) ? key : JSON.stringify(key);
}

function typeSignature(t: InferredType): string {
  switch (t.kind) {
    case "primitive":
      return t.name;
    case "array":
      return `(${typeSignature(t.element)})[]`;
    case "union":
      return t.members.map(typeSignature).sort().join(" | ");
    case "object":
      return t.name;
  }
}

function mergeTypes(types: InferredType[]): InferredType {
  const flat: InferredType[] = [];
  for (const t of types) {
    if (t.kind === "union") flat.push(...t.members);
    else flat.push(t);
  }

  // Merge object shapes if multiple objects exist in union
  const objectTypes = flat.filter(
    (t): t is Extract<InferredType, { kind: "object" }> => t.kind === "object"
  );
  const nonObjectTypes = flat.filter((t) => t.kind !== "object");

  const dedupedNonObj = new Map<string, InferredType>();
  for (const t of nonObjectTypes) {
    if (t.kind === "array") {
      const existingArr = Array.from(dedupedNonObj.values()).find(
        (x): x is Extract<InferredType, { kind: "array" }> => x.kind === "array"
      );
      if (existingArr) {
        existingArr.element = mergeTypes([existingArr.element, t.element]);
        continue;
      }
    }
    dedupedNonObj.set(typeSignature(t), t);
  }

  const finalMembers: InferredType[] = Array.from(dedupedNonObj.values());

  if (objectTypes.length > 0) {
    if (objectTypes.length === 1) {
      finalMembers.push(objectTypes[0]);
    } else {
      const mergedFields = new Map<string, { type: InferredType; optional: boolean }>();
      const allKeys = new Set<string>();
      for (const obj of objectTypes) {
        obj.fields.forEach((_, k) => allKeys.add(k));
      }
      allKeys.forEach((key) => {
        const presentTypes: InferredType[] = [];
        let missingInAny = false;
        let optionalInAny = false;
        for (const obj of objectTypes) {
          const entry = obj.fields.get(key);
          if (!entry) {
            missingInAny = true;
          } else {
            presentTypes.push(entry.type);
            if (entry.optional) optionalInAny = true;
          }
        }
        mergedFields.set(key, {
          type: mergeTypes(presentTypes),
          optional: missingInAny || optionalInAny,
        });
      });
      finalMembers.push({
        kind: "object",
        name: objectTypes[0].name,
        fields: mergedFields,
      });
    }
  }

  if (finalMembers.length === 0) return { kind: "primitive", name: "unknown" };
  if (finalMembers.length === 1) return finalMembers[0];
  return { kind: "union", members: finalMembers };
}

export function jsonToTypeScript(
  input: string,
  options: JsonToTsOptions
): JsonToTsResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!input.trim()) {
    return { ok: true, output: "", arrayShapeDiffers: false, durationMs: 0 };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (err) {
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return {
      ok: false,
      output: "",
      arrayShapeDiffers: false,
      error: err instanceof Error ? err.message : "Invalid JSON input.",
      durationMs: Math.max(0, end - start),
    };
  }

  const rootName = sanitizeRootName(options.rootName);
  const usedNames = new Set<string>();
  const declarations: Array<{
    name: string;
    fields: Map<string, { type: InferredType; optional: boolean }>;
  }> = [];
  let arrayShapeDiffers = false;

  const allocName = (desired: string): string => {
    if (!usedNames.has(desired)) {
      usedNames.add(desired);
      return desired;
    }
    let idx = 2;
    while (usedNames.has(`${desired}${idx}`)) idx++;
    const next = `${desired}${idx}`;
    usedNames.add(next);
    return next;
  };

  function infer(value: unknown, hintName: string, isRoot = false): InferredType {
    if (value === null) return { kind: "primitive", name: "null" };
    if (typeof value === "string") return { kind: "primitive", name: "string" };
    if (typeof value === "number") return { kind: "primitive", name: "number" };
    if (typeof value === "boolean") return { kind: "primitive", name: "boolean" };

    if (Array.isArray(value)) {
      if (value.length === 0) {
        return { kind: "array", element: { kind: "primitive", name: "unknown" } };
      }

      const itemHint = hintName.endsWith("s") && hintName.length > 2
        ? hintName.slice(0, -1)
        : `${hintName}Item`;

      // Check if array contains objects with differing keys
      const objItems = value.filter(
        (v): v is Record<string, unknown> =>
          v !== null && typeof v === "object" && !Array.isArray(v)
      );
      if (objItems.length > 1) {
        const firstKeys = Object.keys(objItems[0]).sort().join("\0");
        for (let i = 1; i < objItems.length; i++) {
          if (Object.keys(objItems[i]).sort().join("\0") !== firstKeys) {
            arrayShapeDiffers = true;
            break;
          }
        }
      }

      const sharedObjName = objItems.length > 0 ? allocName(itemHint) : itemHint;
      const inferredItems = value.map((item) => {
        if (item !== null && typeof item === "object" && !Array.isArray(item)) {
          return inferObject(item as Record<string, unknown>, sharedObjName);
        }
        return infer(item, itemHint);
      });

      const merged = mergeTypes(inferredItems);
      if (merged.kind === "object") {
        registerDeclaration(merged.name, merged.fields);
      } else if (merged.kind === "union") {
        for (const m of merged.members) {
          if (m.kind === "object") {
            registerDeclaration(m.name, m.fields);
          }
        }
      }
      return { kind: "array", element: merged };
    }

    if (typeof value === "object") {
      const name = isRoot ? allocName(rootName) : allocName(hintName);
      const objType = inferObject(value as Record<string, unknown>, name);
      registerDeclaration(objType.name, objType.fields);
      return objType;
    }

    return { kind: "primitive", name: "unknown" };
  }

  function inferObject(
    record: Record<string, unknown>,
    name: string
  ): Extract<InferredType, { kind: "object" }> {
    const fields = new Map<string, { type: InferredType; optional: boolean }>();
    for (const [k, v] of Object.entries(record)) {
      const childHint = toPascalCaseTypeName(k);
      fields.set(k, {
        type: infer(v, childHint),
        optional: false,
      });
    }
    return { kind: "object", name, fields };
  }

  function registerDeclaration(
    name: string,
    fields: Map<string, { type: InferredType; optional: boolean }>
  ) {
    const existingIdx = declarations.findIndex((d) => d.name === name);
    if (existingIdx >= 0) {
      declarations[existingIdx] = { name, fields };
    } else {
      declarations.push({ name, fields });
    }
  }

  function renderType(t: InferredType): string {
    switch (t.kind) {
      case "primitive":
        return t.name;
      case "object":
        return t.name;
      case "array": {
        const inner = renderType(t.element);
        return t.element.kind === "union" ? `(${inner})[]` : `${inner}[]`;
      }
      case "union":
        return t.members.map(renderType).join(" | ");
    }
  }

  const rootType = infer(parsed, rootName, true);
  const exportPrefix = options.useExport ? "export " : "";
  const readonlyPrefix = options.readonlyProps ? "readonly " : "";

  const blocks: string[] = [];

  if (rootType.kind !== "object") {
    blocks.push(`${exportPrefix}type ${rootName} = ${renderType(rootType)};`);
  }

  // Put root object first, then nested declarations
  const ordered = [...declarations].sort((a, b) => {
    if (a.name === rootName) return -1;
    if (b.name === rootName) return 1;
    return 0;
  });

  for (const decl of ordered) {
    const lines: string[] = [];
    if (options.declarationKind === "interface") {
      lines.push(`${exportPrefix}interface ${decl.name} {`);
    } else {
      lines.push(`${exportPrefix}type ${decl.name} = {`);
    }

    decl.fields.forEach((meta, key) => {
      const opt = options.allOptional || meta.optional ? "?" : "";
      lines.push(
        `  ${readonlyPrefix}${formatPropertyKey(key)}${opt}: ${renderType(meta.type)};`
      );
    });

    lines.push("}");
    blocks.push(lines.join("\n"));
  }

  const end = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    ok: true,
    output: blocks.join("\n\n"),
    arrayShapeDiffers,
    durationMs: Math.max(0, end - start),
  };
}
