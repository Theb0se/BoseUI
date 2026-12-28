import type { PulseComponentMeta } from "../../types/component";

export const ColorSwatchFanMeta: PulseComponentMeta = {
  title: "Color Swatch Fan",
  description:
    "Compact color dot picker that fans out into a staggered row or curved arc of swatches with Framer Motion springs and a shared layoutId selection ring.",
  tagline: "Compact color dot that fans into a spring-animated swatch row or arc.",
  category: "Inputs",
  badges: ["New", "Inputs", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "color swatch fan",
    "color picker react",
    "animated swatch picker",
    "framer motion color picker",
    "tailwind color swatches",
  ],
  features: [
    "Compact trigger showing the active color, name, and hex code.",
    "Two fan layouts: horizontal strip ('row') or curved radial fan ('arc').",
    "Staggered spring entrance and shared layoutId ring that follows the active swatch.",
    "Escape key and outside-click dismissal with focus return to the trigger.",
    "Respects prefers-reduced-motion by disabling fan travel and scale animations.",
  ],
  accessibility: [
    "Uses role='radiogroup' and role='radio' with aria-checked and clear color labels.",
    "Supports Escape to close and restores focus to the trigger button.",
    "Maintains visible focus rings on every swatch and the trigger.",
  ],
  props: [
    {
      name: "swatches",
      type: "ColorSwatch[]",
      description: "Array of { name, value } color options.",
    },
    {
      name: "value",
      type: "string",
      description: "Controlled active color value.",
    },
    {
      name: "defaultValue",
      type: "string",
      description: "Initial color value when uncontrolled.",
    },
    {
      name: "label",
      type: "string",
      default: '"Accent color"',
      description: "Accessible label for the picker and radiogroup.",
    },
    {
      name: "showLabel",
      type: "boolean",
      default: "true",
      description: "Shows the selected swatch name and hex code next to the trigger.",
    },
    {
      name: "variant",
      type: '"row" | "arc"',
      default: '"row"',
      description: "Expanded fan geometry.",
    },
    {
      name: "closeOnSelect",
      type: "boolean",
      default: "true",
      description: "Closes the fan immediately after picking a swatch.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Disables opening or selecting swatches.",
    },
    {
      name: "onChange",
      type: "(swatch: ColorSwatch) => void",
      description: "Called with the selected swatch object.",
    },
    {
      name: "stiffness",
      type: "number",
      default: "420",
      description: "Spring stiffness for swatch expansion and ring morph.",
    },
    {
      name: "damping",
      type: "number",
      default: "28",
      description: "Spring damping for swatch expansion and ring morph.",
    },
  ],
  usageCode: `import { useState } from "react";
import { ColorSwatchFan } from "@/components/ui/color-swatch-fan";

export function AccentPicker() {
  const [color, setColor] = useState("#f43f5e");

  return (
    <ColorSwatchFan
      label="Theme accent"
      value={color}
      onChange={(swatch) => setColor(swatch.value)}
      variant="row"
    />
  );
}`,
};

export default ColorSwatchFanMeta;
