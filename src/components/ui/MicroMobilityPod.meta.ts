import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Micro Mobility Pod",
  description:
    "Electric scooter telemetry widget displaying real-time range estimation, battery charge bar, motor lock/ready toggle, and Eco/Drive/Sport speed limit selector.",
  tagline: "EV scooter telemetry widget with lock switch and drive mode selector.",
  category: "Widgets",
  badges: ["New", "Widgets", "Mobility", "Telemetry"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "micro mobility pod",
    "electric scooter widget",
    "ev dashboard widget react",
    "battery range card",
  ],
  features: [
    "Recalculates estimated range (km) and top speed limit across Eco, Drive, and Sport modes.",
    "One-tap motor lock/ready hardware toggle.",
    "Spring-animated charge indicator bar.",
  ],
  accessibility: [
    "Lock toggle and drive mode buttons expose aria-pressed states.",
  ],
  props: [
    { name: "modelName", type: "string", default: '"Bose S1 Glide"', description: "Vehicle title." },
    { name: "batteryPct", type: "number", default: "82", description: "Battery charge percentage." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { MicroMobilityPod } from "@/components/ui/micro-mobility-pod";

export function Example() {
  return <MicroMobilityPod modelName="City Commuter X" batteryPct={86} />;
}`,
};

export default meta;
