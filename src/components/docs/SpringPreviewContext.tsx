"use client";

import React, { createContext, useContext } from "react";
import type { ComponentPropMeta } from "@/types/component";

export type SpringParamKey = "stiffness" | "damping" | "mass";

export interface SpringPhysicsValues {
  stiffness?: number;
  damping?: number;
  mass?: number;
}

export interface SpringParamConfig {
  key: SpringParamKey;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
}

const SPRING_DEFAULTS: Record<
  SpringParamKey,
  { label: string; fallback: number; min: number; max: number; step: number }
> = {
  stiffness: { label: "Stiffness", fallback: 180, min: 40, max: 600, step: 5 },
  damping: { label: "Damping", fallback: 15, min: 2, max: 60, step: 1 },
  mass: { label: "Mass", fallback: 1, min: 0.1, max: 3, step: 0.1 },
};

const SpringPreviewContext = createContext<SpringPhysicsValues | undefined>(
  undefined
);

export function SpringPreviewProvider({
  value,
  children,
}: {
  value?: SpringPhysicsValues;
  children: React.ReactNode;
}) {
  return (
    <SpringPreviewContext.Provider value={value}>
      {children}
    </SpringPreviewContext.Provider>
  );
}

export function useSpringPreview(): SpringPhysicsValues | undefined {
  return useContext(SpringPreviewContext);
}

export function extractSpringConfigs(
  componentProps?: ComponentPropMeta[]
): SpringParamConfig[] {
  if (!componentProps || componentProps.length === 0) return [];

  const configs: SpringParamConfig[] = [];
  const order: SpringParamKey[] = ["stiffness", "damping", "mass"];

  for (const key of order) {
    const prop = componentProps.find((p) => p.name === key);
    if (!prop) continue;
    const spec = SPRING_DEFAULTS[key];
    const rawDefault = prop.default ?? prop.defaultValue;
    const parsed = rawDefault !== undefined ? Number(rawDefault) : NaN;
    const defaultValue = Number.isFinite(parsed) ? parsed : spec.fallback;
    const min = Math.min(spec.min, defaultValue);
    const max = Math.max(spec.max, Math.ceil(defaultValue * 1.5));

    configs.push({
      key,
      label: spec.label,
      defaultValue,
      min,
      max,
      step: spec.step,
    });
  }

  return configs;
}

export function rewriteUsageWithSpringProps(
  usageCode: string,
  values: SpringPhysicsValues,
  defaults: SpringPhysicsValues
): string {
  const entries = (["stiffness", "damping", "mass"] as SpringParamKey[])
    .map((key) => {
      const val = values[key];
      const def = defaults[key];
      if (val === undefined) return null;
      return { key, val, changed: val !== def };
    })
    .filter((item): item is { key: SpringParamKey; val: number; changed: boolean } =>
      Boolean(item)
    );

  if (entries.length === 0 || entries.every((e) => !e.changed)) {
    return usageCode;
  }

  // Match the first PascalCase JSX opening tag (preferring after `return`)
  const returnIdx = usageCode.indexOf("return");
  const searchStart = returnIdx >= 0 ? returnIdx : 0;
  const head = usageCode.slice(0, searchStart);
  const tail = usageCode.slice(searchStart);

  const tagRegex = /<([A-Z][A-Za-z0-9]*)([\s\S]*?)(\s*\/?>)/;
  const match = tagRegex.exec(tail);
  if (!match) return usageCode;

  let attrs = match[2];
  const closing = match[3];

  for (const { key, val, changed } of entries) {
    const existingPropRegex = new RegExp(`\\b${key}=\\{[^}]*\\}`);
    if (existingPropRegex.test(attrs)) {
      attrs = attrs.replace(existingPropRegex, `${key}={${val}}`);
    } else if (changed) {
      const isMultiline = attrs.includes("\n");
      if (isMultiline) {
        const indentMatch = /\n([ \t]+)\S/.exec(attrs);
        const indent = indentMatch ? indentMatch[1] : "      ";
        attrs = `${attrs.replace(/\s*$/, "")}\n${indent}${key}={${val}}`;
      } else {
        attrs = `${attrs} ${key}={${val}}`;
      }
    }
  }

  const updatedTail =
    tail.slice(0, match.index) +
    `<${match[1]}${attrs}${closing}` +
    tail.slice(match.index + match[0].length);

  return head + updatedTail;
}
