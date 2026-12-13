import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Transit Dispatch Tile",
  description:
    "Live vehicle arrival and curbside pickup widget featuring plate badge, animated progress track, and interactive arrival stages.",
  tagline: "Precision ride-pickup telemetry with curbside arrival state simulation.",
  category: "Widgets",
  badges: ["Widget", "Mobility", "ETA"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "ride",
    "pickup",
    "dispatch",
    "transit",
    "vehicle",
    "eta",
    "widget",
  ],
  features: [
    "Three interactive arrival stages: Dispatched, Approaching, and At Curb",
    "Spring-animated progress track with color-coded stage state",
    "License plate badge, driver verification chip, and pickup zone readout",
    "Hardware instrument bezel supporting light and dark modes",
  ],
  accessibility: [
    "Stage buttons use aria-pressed and role='group' semantics",
    "Clear tabular ETA typography and high-contrast status pills",
    "Respects prefers-reduced-motion on progress bar transitions",
  ],
  props: [
    {
      name: "vehicleModel",
      type: "string",
      default: '"Polestar 2 · Obsidian"',
      description: "Make, model, and color label of the dispatched vehicle.",
    },
    {
      name: "plateNumber",
      type: "string",
      default: '"8XLP-409"',
      description: "License plate identifier shown in the badge.",
    },
    {
      name: "driverName",
      type: "string",
      default: '"M. Alvarez"',
      description: "Verified driver display name.",
    },
    {
      name: "pickupSpot",
      type: "string",
      default: '"North Terminal Curb B"',
      description: "Curbside pickup zone text.",
    },
    {
      name: "initialStage",
      type: '"Dispatched" | "Approaching" | "At Curb"',
      default: '"Approaching"',
      description: "Starting dispatch stage.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Additional classes merged onto the outer instrument bezel.",
    },
  ],
  usageCode: `import { TransitDispatchTile } from "@/components/ui/transit-dispatch-tile";

export function PickupStatusCard() {
  return <TransitDispatchTile />;
}`,
};
