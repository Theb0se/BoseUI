import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Wireless Link Module",
  description:
    "BLE 5.3 RF transceiver widget with pulsing pairing wave rings, spring-detent radio switch, and interactive paired peripheral RSSI rows.",
  tagline: "Bluetooth RF transceiver widget with paired device toggles and RSSI readouts.",
  category: "Widgets",
  badges: ["New", "Widgets", "Connectivity", "Interactive"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "wireless link module",
    "bluetooth widget react",
    "device pairing ui",
    "hardware toggle widget",
  ],
  features: [
    "Animated RF pulse ring around the Bluetooth icon when radio is active.",
    "Spring-animated radio switch with full peripheral disable state.",
    "Interactive device list showing real-time dBm signal telemetry.",
  ],
  accessibility: [
    "Master toggle uses role='switch' with aria-checked.",
    "Device rows expose aria-pressed and disabled state cleanly.",
    "Honors prefers-reduced-motion.",
  ],
  props: [
    {
      name: "defaultEnabled",
      type: "boolean",
      default: "true",
      description: "Initial state of the Bluetooth radio switch.",
    },
    {
      name: "className",
      type: "string",
      default: "undefined",
      description: "Additional Tailwind CSS classes merged onto the outer bezel.",
    },
  ],
  usageCode: `import { WirelessLinkModule } from "@/components/ui/wireless-link-module";

export function Example() {
  return <WirelessLinkModule defaultEnabled />;
}`,
};

export default meta;
