import type { PulseComponentMeta } from "../../types/component";

export const RotaryDetentKnobMeta: PulseComponentMeta = {
  title: "Rotary Detent Knob",
  description:
    "Hardware-inspired rotary dial with radial tick indicators, vertical pointer drag control, double-click reset, and spring-damped rotation.",
  tagline: "Draggable rotary dial with radial ticks and spring rotation.",
  category: "Inputs",
  badges: ["New", "Inputs", "Spring Physics", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "rotary knob react",
    "dial control framer motion",
    "audio knob component",
    "detent dial tailwind",
  ],
  features: [
    "Drag vertically to rotate with Shift fine-tuning and double-click reset to defaultValue.",
    "Radial tick ring highlights progress up to the active value.",
    "Spring-damped needle rotation using Framer Motion useMotionValue and useSpring.",
    "Full keyboard control with Arrow keys, Shift+Arrow, Home, and End.",
  ],
  accessibility: [
    "Uses role='slider' with aria-valuemin, aria-valuemax, aria-valuenow, and aria-valuetext.",
    "Supports Arrow keys, Shift+Arrow, Home, and End navigation.",
    "Disables spring oscillation when prefers-reduced-motion is enabled.",
  ],
  props: [
    { name: "value", type: "number", description: "Controlled numeric value." },
    { name: "defaultValue", type: "number", default: "64", description: "Initial value when uncontrolled." },
    { name: "min", type: "number", default: "0", description: "Minimum value." },
    { name: "max", type: "number", default: "100", description: "Maximum value." },
    { name: "step", type: "number", default: "1", description: "Value step increment." },
    { name: "ticks", type: "number", default: "11", description: "Number of radial tick marks." },
    { name: "label", type: "string", default: '"Output Gain"', description: "Visible and accessible label." },
    { name: "unit", type: "string", default: '"%"', description: "Unit suffix." },
    { name: "size", type: "number", default: "96", description: "Knob diameter in pixels." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables interaction." },
    { name: "onValueChange", type: "(nextValue: number) => void", description: "Fired when the value changes." },
  ],
  usageCode: `import { useState } from "react";
import { RotaryDetentKnob } from "@/components/ui/rotary-detent-knob";

export function GainControl() {
  const [gain, setGain] = useState(64);
  return <RotaryDetentKnob label="Output Gain" value={gain} onValueChange={setGain} />;
}`,
};

export default RotaryDetentKnobMeta;
