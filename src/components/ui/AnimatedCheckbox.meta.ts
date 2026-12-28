import type { PulseComponentMeta } from "../../types/component";

export const AnimatedCheckboxMeta: PulseComponentMeta = {
  title: "Animated Checkbox",
  description:
    "Accessible checkbox whose SVG checkmark draws itself like a pen stroke with spring press feedback and reduced-motion support.",
  tagline: "Checkbox whose tick draws itself like a pen stroke.",
  category: "Inputs",
  badges: ["New", "Inputs", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "animated checkbox react",
    "svg stroke checkbox",
    "framer motion checkbox",
    "tailwind checkbox",
  ],
  features: [
    "Self-drawing SVG checkmark using Framer Motion pathLength easing.",
    "Controlled (checked + onCheckedChange) and uncontrolled (defaultChecked) modes.",
    "Supports description helper text, disabled state, and light/dark themes.",
  ],
  accessibility: [
    "Uses a native <input type='checkbox'> with visible peer focus ring.",
    "Connects helper text via aria-describedby.",
    "Disables stroke draw and box pulse when prefers-reduced-motion is enabled.",
  ],
  props: [
    { name: "checked", type: "boolean", description: "Controlled checked state." },
    { name: "defaultChecked", type: "boolean", default: "false", description: "Initial state when uncontrolled." },
    { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called when toggled." },
    { name: "label", type: "string", default: '"Email release notes"', description: "Label copy." },
    { name: "description", type: "string", description: "Optional helper text." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables interaction." },
  ],
  usageCode: `import { useState } from "react";
import { AnimatedCheckbox } from "@/components/ui/animated-checkbox";

export function Preferences() {
  const [checked, setChecked] = useState(true);
  return (
    <AnimatedCheckbox
      checked={checked}
      onCheckedChange={setChecked}
      label="Email release notes"
      description="Monthly changelog summary, no marketing emails."
    />
  );
}`,
};

export default AnimatedCheckboxMeta;
