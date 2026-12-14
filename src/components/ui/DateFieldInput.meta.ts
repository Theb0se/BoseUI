import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Date Field Input",
  description:
    "Accessible labeled date picker field with controlled/uncontrolled ISO value state, min/max bounds, animated calendar popover, and native form input support.",
  tagline: "Form-ready date field input with keyboard-friendly dropdown calendar.",
  category: "Inputs",
  badges: ["New", "Form", "Input"],
  createdAt: "2026-12-14",
  featured: false,
  keywords: [
    "date input",
    "date field",
    "date picker",
    "calendar input",
    "form input",
    "date of birth",
  ],
  features: [
    "Controlled and uncontrolled ISO date state with min and max bounds",
    "Hidden synchronized input for native form submission and required validation",
    "Animated month grid popover with Today quick-pick and Clear actions",
    "Full light/dark theme contrast and prefers-reduced-motion support",
  ],
  accessibility: [
    "Trigger button declares aria-haspopup='dialog', aria-expanded, and aria-controls",
    "Keyboard open via Enter/Space/ArrowDown and dismiss with Escape restoring focus",
    "Individual day buttons expose full localized aria-label and aria-pressed states",
  ],
  props: [
    {
      name: "label",
      type: "string",
      default: '"Date of birth"',
      description: "Field label displayed above the trigger button.",
    },
    {
      name: "placeholder",
      type: "string",
      default: '"Select a date"',
      description: "Placeholder text shown when no date is selected.",
    },
    {
      name: "value",
      type: "string",
      description: "Controlled ISO date value (YYYY-MM-DD).",
    },
    {
      name: "defaultValue",
      type: "string",
      default: '""',
      description: "Initial uncontrolled ISO date value (YYYY-MM-DD).",
    },
    {
      name: "min",
      type: "string",
      description: "Minimum selectable ISO date (YYYY-MM-DD).",
    },
    {
      name: "max",
      type: "string",
      description: "Maximum selectable ISO date (YYYY-MM-DD).",
    },
    {
      name: "hint",
      type: "string",
      description: "Helper text displayed beneath the input when valid.",
    },
    {
      name: "error",
      type: "boolean",
      default: "false",
      description: "Enables error styling and renders errorMessage.",
    },
    {
      name: "errorMessage",
      type: "string",
      default: '"Enter a valid date."',
      description: "Validation message displayed when error is true.",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Callback invoked with the updated ISO date string.",
    },
  ],
  usageCode: `import { DateFieldInput } from "@/components/ui/date-field-input";

export function BirthdateField() {
  return (
    <DateFieldInput
      label="Date of birth"
      hint="Must be 18 or older"
      max="2008-12-31"
    />
  );
}`,
};
