import type { ToolIconKey } from "./icons";

export const TOOL_CATEGORIES = [
  "Text and Encoding",
  "JSON and Data",
  "Web and URLs",
  "Dev Utilities",
  "Design and CSS",
  "Security and IDs",
  "Time and Numbers",
] as const;

export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export interface ToolFaqItem {
  q: string;
  a: string;
}

export interface ToolExampleItem {
  label: string;
  input: string;
}

export interface ToolRelatedResource {
  label: string;
  href: string;
  kind: "component" | "hook" | "docs";
}

export interface ToolMeta {
  slug: string;
  name: string;
  seoTitle: string;
  seoDescription: string;
  shortDescription: string;
  category: ToolCategory;
  icon: ToolIconKey;
  badge?: string;
  formats?: string[];
  tags: string[];
  keywords: string[];
  related: string[];
  faq: ToolFaqItem[];
  examples: ToolExampleItem[];
  howToUse: [string, string, string];
  isNew: boolean;
  dependencies: string[];
  relatedResource?: ToolRelatedResource;
}
