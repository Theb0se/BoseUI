import type { PulseComponentMeta } from "../../types/component";

export const ApiQuotaCardMeta: PulseComponentMeta = {
  title: "API Quota Card",
  description: "Usage quota card with threshold-colored progress bar (green, amber, rose), reset window, and upgrade action.",
  tagline: "API usage quota card with threshold bar and reset readout.",
  category: "Cards",
  badges: ["New", "Dashboard", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["api quota card react", "usage limit card tailwind", "billing quota ui"],
  features: ["Animates scaleX from left with threshold colors at 75% and 92%.", "Tabular numeric readouts."],
  accessibility: ["Exposes role='progressbar' with min/max/now values."],
  props: [
    { name: "used", type: "number", default: "78400", description: "Requests consumed." },
    { name: "limit", type: "number", default: "100000", description: "Monthly limit." },
    { name: "resetLabel", type: "string", default: '"Resets in 6 days"', description: "Billing cycle hint." },
  ],
  usageCode: `import { ApiQuotaCard } from "@/components/ui/api-quota-card";\n\nexport function Usage() {\n  return <ApiQuotaCard used={78400} limit={100000} />;\n}`,
};

export default ApiQuotaCardMeta;
