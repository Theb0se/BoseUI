import type { PulseComponentMeta } from "../../types/component";

export const QuantityStepperMeta: PulseComponentMeta = {
  title: "Quantity Stepper",
  description:
    "Compact e-commerce quantity stepper with directional vertical digit ticks and a subtle horizontal shake when hitting min or max bounds.",
  tagline: "E-commerce quantity stepper with directional digit ticks and end-stop shake.",
  category: "Inputs",
  badges: ["New", "E-Commerce", "Spring Physics", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["quantity stepper react", "number stepper ecommerce", "tailwind quantity input"],
  features: [
    "Digits slide vertically up on increment and down on decrement with tabular numerals.",
    "Gentle horizontal end-stop shake signals min/max limits without jarring alerts.",
    "Supports controlled (value + onValueChange) and uncontrolled (defaultValue) modes.",
  ],
  accessibility: [
    "Uses role='group', aria-live='polite' readout, and explicit Decrease/Increase labels.",
    "Disables vertical travel and shake under prefers-reduced-motion.",
  ],
  props: [
    { name: "value", type: "number", description: "Controlled quantity." },
    { name: "defaultValue", type: "number", default: "1", description: "Initial quantity when uncontrolled." },
    { name: "min", type: "number", default: "1", description: "Lower bound." },
    { name: "max", type: "number", default: "10", description: "Upper bound." },
    { name: "label", type: "string", default: '"Quantity"', description: "Accessible label." },
    { name: "onValueChange", type: "(value: number) => void", description: "Called on change." },
  ],
  usageCode: `import { useState } from "react";
import { QuantityStepper } from "@/components/ui/quantity-stepper";

export function CartRowQty() {
  const [qty, setQty] = useState(1);
  return <QuantityStepper value={qty} onValueChange={setQty} min={1} max={10} />;
}`,
};

export default QuantityStepperMeta;
