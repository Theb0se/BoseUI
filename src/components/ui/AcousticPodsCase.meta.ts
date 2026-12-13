import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Acoustic Pods Case",
  description:
    "Dual-earbud and charging case hardware telemetry widget featuring L/R/Case battery bars, lid dock state toggle, and sliding ANC/Ambient/Off acoustic tabs.",
  tagline: "L/R earbud and case battery gauge with sliding ANC control tabs.",
  category: "Widgets",
  badges: ["New", "Widgets", "Audio", "Hardware"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "acoustic pods case",
    "earbuds battery widget",
    "anc control widget",
    "audio hardware ui",
  ],
  features: [
    "Individual Left, Right, and Charging Case battery meters with spring progress bars.",
    "Sliding Framer Motion layoutId selector for ANC, Ambient, and Off modes.",
    "Interactive lid Open/Dock state toggle.",
  ],
  accessibility: [
    "Noise control modes expose role='tablist', role='tab', and aria-selected.",
    "Dock button exposes aria-pressed state and keyboard focus ring.",
  ],
  props: [
    { name: "leftCharge", type: "number", default: "92", description: "Left pod charge %." },
    { name: "rightCharge", type: "number", default: "88", description: "Right pod charge %." },
    { name: "caseCharge", type: "number", default: "64", description: "Case battery %." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { AcousticPodsCase } from "@/components/ui/acoustic-pods-case";

export function Example() {
  return <AcousticPodsCase leftCharge={94} rightCharge={91} caseCharge={70} />;
}`,
};

export default meta;
