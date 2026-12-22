import type { PulseComponentMeta } from "../../types/component";

export const StarRatingMeta: PulseComponentMeta = {
  title: "Star Rating",
  description:
    "Accessible star rating control with hover preview, spring tap pop, tabular score readout, and keyboard arrow navigation.",
  tagline: "Star rating input with hover preview and spring tap feedback.",
  category: "Inputs",
  badges: ["New", "Inputs", "Spring Physics", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["star rating react", "animated rating component", "tailwind star rating"],
  features: [
    "Hover preview highlights stars cleanly before committing a click.",
    "Snappy spring scale pop on hover and tap.",
    "Supports ArrowLeft/ArrowRight keyboard selection and controlled state.",
  ],
  accessibility: [
    "Implements role='radiogroup' and role='radio' with aria-checked labels.",
    "Disables scale transforms under prefers-reduced-motion.",
  ],
  props: [
    { name: "value", type: "number", description: "Controlled rating value." },
    { name: "defaultValue", type: "number", default: "4", description: "Initial rating when uncontrolled." },
    { name: "max", type: "number", default: "5", description: "Total star count." },
    { name: "label", type: "string", default: '"Rating"', description: "Accessible group label." },
    { name: "onValueChange", type: "(rating: number) => void", description: "Called when rating updates." },
  ],
  usageCode: `import { useState } from "react";
import { StarRating } from "@/components/ui/star-rating";

export function ReviewScore() {
  const [score, setScore] = useState(4);
  return <StarRating value={score} onValueChange={setScore} />;
}`,
};

export default StarRatingMeta;
