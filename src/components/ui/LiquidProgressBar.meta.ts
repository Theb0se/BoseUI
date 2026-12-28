import type { PulseComponentMeta } from "../../types/component";

export const LiquidProgressBarMeta: PulseComponentMeta = {
  title: "Liquid Progress Bar",
  description:
    "Accessible progress bar whose fill features a velocity-reactive liquid leading edge that settles cleanly into emerald completion at 100%.",
  tagline: "Progress bar with a liquid leading edge that settles on completion.",
  category: "Motion",
  badges: ["New", "Feedback", "Spring Physics", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "liquid progress bar react",
    "animated progress bar framer motion",
    "tailwind progress bar",
  ],
  features: [
    "Leading edge stretches slightly based on spring velocity while advancing and flattens at rest.",
    "Transitions cleanly to emerald with an animated checkmark at 100%.",
    "Supports controlled (value) and uncontrolled demo modes.",
  ],
  accessibility: [
    "Implements role='progressbar' with aria-valuemin, aria-valuemax, aria-valuenow, and aria-label.",
    "Respects prefers-reduced-motion by disabling leading-edge stretch and spring travel.",
  ],
  props: [
    { name: "value", type: "number", description: "Controlled percentage (0–100)." },
    { name: "defaultValue", type: "number", default: "62", description: "Initial percentage when uncontrolled." },
    { name: "label", type: "string", default: '"Uploading build"', description: "Visible and accessible label." },
    { name: "showControls", type: "boolean", default: "true", description: "Shows preset buttons in uncontrolled mode." },
  ],
  usageCode: `import { LiquidProgressBar } from "@/components/ui/liquid-progress-bar";

export function UploadStatus({ percent }: { percent: number }) {
  return <LiquidProgressBar value={percent} label="Uploading assets" />;
}`,
};

export default LiquidProgressBarMeta;
