import type { ComponentType } from "react";
import {
  Binary,
  Braces,
  Calculator,
  CalendarClock,
  CaseSensitive,
  Clock,
  Code,
  Database,
  FileCode2,
  FileDiff,
  FileText,
  Fingerprint,
  GitBranch,
  Globe,
  Hash,
  Image,
  KeyRound,
  Link,
  Lock,
  Paintbrush,
  Palette,
  Regex,
  Tag,
  Wrench,
} from "lucide-react";

export type ToolIconProps = {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
};

export const TOOL_ICONS = {
  regex: Regex,
  diff: FileDiff,
  jwt: KeyRound,
  base64: Binary,
  url: Link,
  html: Code,
  hash: Hash,
  uuid: Fingerprint,
  json: Braces,
  timestamp: Clock,
  case: CaseSensitive,
  color: Palette,
  cron: CalendarClock,
  sql: Database,
  yaml: FileText,
  git: GitBranch,
  css: Paintbrush,
  image: Image,
  chmod: Lock,
  globe: Globe,
  calculator: Calculator,
  tag: Tag,
  fileCode: FileCode2,
  default: Wrench,
} as const satisfies Record<string, ComponentType<ToolIconProps>>;

export type ToolIconKey = keyof typeof TOOL_ICONS;

export function getToolIcon(key?: ToolIconKey): ComponentType<ToolIconProps> {
  if (!key || !(key in TOOL_ICONS)) {
    return TOOL_ICONS.default;
  }
  return TOOL_ICONS[key];
}
