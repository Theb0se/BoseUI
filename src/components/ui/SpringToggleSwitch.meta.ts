import type { PulseComponentMeta } from "../../types/component";

export const SpringToggleSwitchMeta: PulseComponentMeta = {
  title: "Spring Toggle Switch",
  description:
    "Accessible boolean toggle switch where the thumb briefly stretches as it travels across the track and settles with a snappy spring.",
  tagline: "Boolean toggle switch with a stretching spring thumb.",
  category: "Inputs",
  badges: ["New", "Inputs", "Spring Physics", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "toggle switch react",
    "animated switch framer motion",
    "tailwind toggle switch",
    "accessible switch",
  ],
  features: [
    "Thumb stretches briefly on flip (scaleX/scaleY) and settles with a spring.",
    "Controlled (checked + onCheckedChange) and uncontrolled (defaultChecked) support.",
    "Three sizes (sm, md, lg) with optional label and description.",
  ],
  accessibility: [
    "Uses role='switch' with aria-checked and aria-describedby for helper text.",
    "Visible focus ring and full keyboard Space/Enter toggling.",
    "Disables stretch and travel under prefers-reduced-motion.",
  ],
  props: [
    { name: "checked", type: "boolean", description: "Controlled checked state." },
    { name: "defaultChecked", type: "boolean", default: "true", description: "Initial state when uncontrolled." },
    { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called when toggled." },
    { name: "label", type: "string", default: '"Auto-save drafts"', description: "Visible label text." },
    { name: "description", type: "string", description: "Optional helper copy." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Switch size preset." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables interaction." },
  ],
  usageCode: `import { useState } from "react";
import { SpringToggleSwitch } from "@/components/ui/spring-toggle-switch";

export function SettingsRow() {
  const [enabled, setEnabled] = useState(true);
  return (
    <SpringToggleSwitch
      label="Auto-save drafts"
      description="Save edits locally every 10 seconds."
      checked={enabled}
      onCheckedChange={setEnabled}
    />
  );
}`,
};

export default SpringToggleSwitchMeta;
