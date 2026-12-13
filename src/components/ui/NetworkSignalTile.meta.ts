import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Network Signal Tile",
  description:
    "Wireless transceiver instrument widget featuring animated Wi-Fi signal arcs, WPA3 link speed telemetry, spring radio switch, and 6 GHz / 5 GHz / 2.4 GHz band selector.",
  tagline: "Wi-Fi transceiver widget with signal arcs, band selector, and radio switch.",
  category: "Widgets",
  badges: ["New", "Widgets", "Networking", "Interactive"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "network signal tile",
    "wifi toggle widget",
    "wireless band switcher",
    "network status react",
  ],
  features: [
    "Animated SVG signal arc indicator synced with selected frequency band.",
    "Spring-physics Wi-Fi radio switch with offline standby state.",
    "6 GHz, 5 GHz, and 2.4 GHz frequency band selector updating link throughput.",
  ],
  accessibility: [
    "Radio toggle uses role='switch' and aria-checked.",
    "Band buttons expose aria-pressed and disabled state when offline.",
  ],
  props: [
    { name: "defaultConnected", type: "boolean", default: "true", description: "Initial connected state." },
    { name: "ssid", type: "string", default: '"Studio_Mesh_6E"', description: "SSID label displayed on tile." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { NetworkSignalTile } from "@/components/ui/network-signal-tile";

export function Example() {
  return <NetworkSignalTile ssid="Lab_Fiber_6E" />;
}`,
};

export default meta;
