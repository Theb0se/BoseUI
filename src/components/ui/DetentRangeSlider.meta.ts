import type { PulseComponentMeta } from "../../types/component";

export const DetentRangeSliderMeta: PulseComponentMeta = {
  title: "Detent Range Slider",
  description:
    "Accessible range slider with magnetic detent snapping, tick indicators, clickable stop labels, and a velocity-tilted value tooltip driven by Framer Motion springs.",
  tagline: "Range slider with magnetic detent ticks and a velocity-tilted tooltip.",
  category: "Inputs",
  badges: ["New", "Inputs", "Spring Physics", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "detent range slider",
    "magnetic slider react",
    "range slider framer motion",
    "velocity tooltip slider",
    "tailwind range input",
  ],
  features: [
    "Magnetic snapping to configurable detent values with subtle tick-mark feedback.",
    "Pointer-velocity tilted tooltip that leans slightly during fast drags and settles upright.",
    "Clickable detent stop labels for instant jumps to common values.",
    "Full keyboard control including Arrow keys, Shift+Arrow for 5× steps, Home, and End.",
    "Respects prefers-reduced-motion by disabling tilt and spring travel.",
  ],
  accessibility: [
    "Implements role='slider' with aria-valuemin, aria-valuemax, aria-valuenow, aria-valuetext, and aria-label.",
    "Supports Arrow keys, Shift+Arrow, Home, and End navigation with visible focus ring.",
    "Disables velocity tilt and thumb scale transforms when prefers-reduced-motion is enabled.",
  ],
  props: [
    {
      name: "value",
      type: "number",
      description: "Controlled numeric value.",
    },
    {
      name: "defaultValue",
      type: "number",
      default: "50",
      description: "Initial value when uncontrolled.",
    },
    {
      name: "min",
      type: "number",
      default: "0",
      description: "Minimum allowed value.",
    },
    {
      name: "max",
      type: "number",
      default: "100",
      description: "Maximum allowed value.",
    },
    {
      name: "step",
      type: "number",
      default: "1",
      description: "Step increment for dragging and keyboard navigation.",
    },
    {
      name: "detents",
      type: "number[]",
      default: "[0, 25, 50, 75, 100]",
      description: "Values marked as magnetic detent ticks along the rail.",
    },
    {
      name: "snapThreshold",
      type: "number",
      default: "3",
      description: "Distance in value units within which pointer drags snap to a detent.",
    },
    {
      name: "label",
      type: "string",
      default: '"Damping"',
      description: "Visible and accessible label for the slider.",
    },
    {
      name: "unit",
      type: "string",
      default: '"%"',
      description: "Unit suffix appended to the readout and tooltip.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Disables pointer and keyboard interaction.",
    },
    {
      name: "onValueChange",
      type: "(nextValue: number) => void",
      description: "Fired whenever the slider value updates.",
    },
    {
      name: "stiffness",
      type: "number",
      default: "420",
      description: "Spring stiffness for thumb movement.",
    },
    {
      name: "damping",
      type: "number",
      default: "30",
      description: "Spring damping for thumb movement.",
    },
  ],
  usageCode: `import { useState } from "react";
import { DetentRangeSlider } from "@/components/ui/detent-range-slider";

export function SpringDampingControl() {
  const [damping, setDamping] = useState(50);

  return (
    <DetentRangeSlider
      label="Damping"
      value={damping}
      onValueChange={setDamping}
      detents={[0, 25, 50, 75, 100]}
      unit="%"
    />
  );
}`,
};

export default DetentRangeSliderMeta;
