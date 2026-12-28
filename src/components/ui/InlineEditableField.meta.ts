import type { PulseComponentMeta } from "../../types/component";

export const InlineEditableFieldMeta: PulseComponentMeta = {
  title: "Inline Editable Field",
  description:
    "Click-to-edit text field that morphs smoothly between read and edit states using Framer Motion layoutId, with keyboard shortcuts, inline validation shake, and a brief saved confirmation.",
  tagline: "Click-to-edit title or field with shared-layout focus ring and saved feedback.",
  category: "Inputs",
  badges: ["New", "Inputs", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "inline editable field",
    "click to edit react",
    "editable title component",
    "inline input framer motion",
    "tailwind editable text",
  ],
  features: [
    "Shared-element layoutId frame smoothly transitions between read and edit states without shifting surrounding layout.",
    "Supports Enter to save, Escape to cancel, and optional blur commit with clean focus return.",
    "Inline validator hook with gentle horizontal shake and accessible error announcements.",
    "Controlled or uncontrolled state with four size presets (sm, md, lg, title).",
    "Respects prefers-reduced-motion across morph, shake, and status transitions.",
  ],
  accessibility: [
    "Renders as a semantic button when idle and a labeled text input when editing.",
    "Returns focus to the trigger button after save or cancel.",
    "Uses aria-invalid and aria-describedby for validation errors, and aria-live='polite' for save confirmation.",
  ],
  props: [
    {
      name: "value",
      type: "string",
      description: "Controlled text value.",
    },
    {
      name: "defaultValue",
      type: "string",
      default: '"Q4 Design System Audit"',
      description: "Initial value when used uncontrolled.",
    },
    {
      name: "placeholder",
      type: "string",
      default: '"Click to add title..."',
      description: "Placeholder shown when value is empty.",
    },
    {
      name: "label",
      type: "string",
      default: '"Editable field"',
      description: "Accessible name announced by screen readers.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg" | "title"',
      default: '"title"',
      description: "Typography scale for the displayed text and input.",
    },
    {
      name: "maxLength",
      type: "number",
      description: "Optional maximum character count.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Prevents entering edit mode.",
    },
    {
      name: "saveOnBlur",
      type: "boolean",
      default: "true",
      description: "Automatically commits valid edits when the input loses focus.",
    },
    {
      name: "validate",
      type: "(nextValue: string) => string | null",
      description: "Optional synchronous validator returning an error message or null.",
    },
    {
      name: "onSave",
      type: "(nextValue: string) => void",
      description: "Called when a valid edit is committed.",
    },
    {
      name: "onCancel",
      type: "() => void",
      description: "Called when editing is cancelled with Escape or the cancel button.",
    },
    {
      name: "stiffness",
      type: "number",
      default: "420",
      description: "Spring stiffness for the shared border morph and status transitions.",
    },
    {
      name: "damping",
      type: "number",
      default: "32",
      description: "Spring damping for the shared border morph and status transitions.",
    },
  ],
  usageCode: `import { useState } from "react";
import { InlineEditableField } from "@/components/ui/inline-editable-field";

export function ProjectHeader() {
  const [title, setTitle] = useState("Q4 Design System Audit");

  return (
    <InlineEditableField
      label="Project title"
      value={title}
      onSave={setTitle}
      validate={(next) => (next.length < 3 ? "Title must be at least 3 characters." : null)}
    />
  );
}`,
};

export default InlineEditableFieldMeta;
